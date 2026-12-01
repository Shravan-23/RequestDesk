import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/errors";
import {
  assertApprovalResolution,
  assertEditable,
  assertRemovable,
  assertTransition,
} from "@/lib/business-rules";
import { nextReference } from "@/lib/references";
import type { z } from "zod";
import type {
  createRequestSchema,
  listQuerySchema,
  transitionSchema,
  updateRequestSchema,
} from "@/lib/validation";

type CreateInput = z.infer<typeof createRequestSchema>;
type UpdateInput = z.infer<typeof updateRequestSchema>;
type TransitionInput = z.infer<typeof transitionSchema>;
type ListQuery = z.infer<typeof listQuerySchema>;

const activeWhere: Prisma.ReturnRequestWhereInput = {
  removedAt: null,
};

export async function findLiveDuplicate(
  orderId: string,
  itemSku: string,
  excludeId?: string,
) {
  return prisma.returnRequest.findFirst({
    where: {
      ...activeWhere,
      orderId,
      itemSku,
      status: { notIn: ["REJECTED", "COMPLETED"] },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
}

export async function createRequest(input: CreateInput) {
  const duplicate = await findLiveDuplicate(input.orderId, input.itemSku);
  if (duplicate) {
    throw new AppError(
      409,
      "DUPLICATE_LIVE_REQUEST",
      `There is already an open request (${duplicate.reference}) for order ${input.orderId} / item ${input.itemSku}. Close or reject it before raising another.`,
    );
  }

  const reference = await nextReference();

  return prisma.returnRequest.create({
    data: {
      reference,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      orderId: input.orderId,
      itemSku: input.itemSku,
      itemName: input.itemName,
      quantity: input.quantity,
      reason: input.reason,
    },
    include: { notes: { orderBy: { createdAt: "asc" } } },
  });
}

export async function getRequestOrThrow(id: string) {
  const request = await prisma.returnRequest.findFirst({
    where: { id, ...activeWhere },
    include: { notes: { orderBy: { createdAt: "asc" } } },
  });

  if (!request) {
    throw new AppError(404, "NOT_FOUND", "Return request not found.");
  }

  return request;
}

export async function listRequests(query: ListQuery) {
  const where: Prisma.ReturnRequestWhereInput = {
    ...activeWhere,
  };

  if (query.status) where.status = query.status;
  if (query.reason) where.reason = query.reason;

  if (query.q) {
    const term = query.q.trim();
    where.OR = [
      { reference: { contains: term, mode: "insensitive" } },
      { customerName: { contains: term, mode: "insensitive" } },
      { customerEmail: { contains: term, mode: "insensitive" } },
      { orderId: { contains: term, mode: "insensitive" } },
      { itemSku: { contains: term, mode: "insensitive" } },
      { itemName: { contains: term, mode: "insensitive" } },
    ];
  }

  const skip = (query.page - 1) * query.pageSize;

  const [total, rows] = await prisma.$transaction([
    prisma.returnRequest.count({ where }),
    prisma.returnRequest.findMany({
      where,
      orderBy: { [query.sort]: query.order },
      skip,
      take: query.pageSize,
      include: {
        notes: {
          select: { id: true },
        },
      },
    }),
  ]);

  return {
    data: rows,
    meta: {
      total,
      page: query.page,
      pageSize: query.pageSize,
      pageCount: Math.max(1, Math.ceil(total / query.pageSize)),
    },
  };
}

export async function updateRequest(id: string, input: UpdateInput) {
  const existing = await getRequestOrThrow(id);
  assertEditable(existing.status);

  const nextOrderId = input.orderId ?? existing.orderId;
  const nextSku = input.itemSku ?? existing.itemSku;

  if (nextOrderId !== existing.orderId || nextSku !== existing.itemSku) {
    const duplicate = await findLiveDuplicate(nextOrderId, nextSku, id);
    if (duplicate) {
      throw new AppError(
        409,
        "DUPLICATE_LIVE_REQUEST",
        `Another live request (${duplicate.reference}) already covers that order and item.`,
      );
    }
  }

  return prisma.returnRequest.update({
    where: { id },
    data: input,
    include: { notes: { orderBy: { createdAt: "asc" } } },
  });
}

export async function transitionRequest(id: string, input: TransitionInput) {
  const existing = await getRequestOrThrow(id);
  assertTransition(existing.status, input.status);
  assertApprovalResolution({
    nextStatus: input.status,
    resolution: input.resolution,
    refundAmount: input.refundAmount ?? null,
  });

  const data: Prisma.ReturnRequestUpdateInput = {
    status: input.status,
  };

  if (input.status === "APPROVED") {
    data.resolution = input.resolution;
    data.refundAmount =
      input.resolution === "REFUND" ? input.refundAmount! : null;
  }

  if (input.status === "REJECTED") {
    // leave any prior resolution untouched (shouldn't exist before approve)
  }

  return prisma.returnRequest.update({
    where: { id },
    data,
    include: { notes: { orderBy: { createdAt: "asc" } } },
  });
}

export async function addNote(
  id: string,
  body: string,
  author: string,
) {
  await getRequestOrThrow(id);

  await prisma.note.create({
    data: { requestId: id, body, author },
  });

  return getRequestOrThrow(id);
}

export async function removeRequest(id: string) {
  const existing = await getRequestOrThrow(id);
  assertRemovable(existing.status);

  // Soft remove — row stays, desk can no longer see it
  await prisma.returnRequest.update({
    where: { id },
    data: { removedAt: new Date() },
  });

  return { id, removed: true };
}
