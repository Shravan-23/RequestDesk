import type { Note, ReturnRequest } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";
import { nextActionsFor } from "@/lib/business-rules";

type RequestWithNotes = ReturnRequest & { notes?: Note[] };

function money(value: Decimal | null) {
  if (value == null) return null;
  return Number(value.toString());
}

export function serializeRequest(request: RequestWithNotes) {
  return {
    id: request.id,
    reference: request.reference,
    customerName: request.customerName,
    customerEmail: request.customerEmail,
    customerPhone: request.customerPhone,
    orderId: request.orderId,
    itemSku: request.itemSku,
    itemName: request.itemName,
    quantity: request.quantity,
    reason: request.reason,
    status: request.status,
    resolution: request.resolution,
    refundAmount: money(request.refundAmount),
    createdAt: request.createdAt.toISOString(),
    updatedAt: request.updatedAt.toISOString(),
    allowedTransitions: nextActionsFor(request.status),
    notes: request.notes
      ? request.notes.map((note) => ({
          id: note.id,
          body: note.body,
          author: note.author,
          createdAt: note.createdAt.toISOString(),
        }))
      : undefined,
  };
}
