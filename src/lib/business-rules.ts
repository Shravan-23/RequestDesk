import {
  DECIDED_STATUSES,
  FINAL_STATUSES,
  REMOVABLE_STATUSES,
} from "@/lib/constants";
import { AppError } from "@/lib/errors";
import type { RequestStatus, Resolution } from "@prisma/client";

const ALLOWED_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  OPEN: ["IN_REVIEW"],
  IN_REVIEW: ["APPROVED", "REJECTED"],
  APPROVED: ["COMPLETED"],
  REJECTED: [],
  COMPLETED: [],
};

export function assertTransition(
  from: RequestStatus,
  to: RequestStatus,
): void {
  if (from === to) {
    throw new AppError(
      400,
      "INVALID_TRANSITION",
      `Request is already ${from}.`,
    );
  }

  const allowed = ALLOWED_TRANSITIONS[from];
  if (!allowed.includes(to)) {
    throw new AppError(
      409,
      "INVALID_TRANSITION",
      `Cannot move a request from ${from} to ${to}. Allowed next steps: ${
        allowed.length ? allowed.join(", ") : "none (final state)"
      }.`,
    );
  }
}

export function assertApprovalResolution(input: {
  nextStatus: RequestStatus;
  resolution?: Resolution | null;
  refundAmount?: number | null;
}): void {
  const { nextStatus, resolution, refundAmount } = input;

  if (nextStatus !== "APPROVED") {
    return;
  }

  if (!resolution) {
    throw new AppError(
      422,
      "RESOLUTION_REQUIRED",
      "Approving a request requires a resolution of Refund, Replacement, or Store Credit.",
    );
  }

  if (resolution === "REFUND") {
    if (refundAmount == null || refundAmount <= 0) {
      throw new AppError(
        422,
        "INVALID_REFUND",
        "A refund resolution needs a refund amount greater than zero.",
      );
    }
    return;
  }

  if (refundAmount != null) {
    throw new AppError(
      422,
      "INVALID_REFUND",
      "Refund amount may only be set when the resolution is Refund.",
    );
  }
}

export function isFinalStatus(status: RequestStatus): boolean {
  return (FINAL_STATUSES as readonly string[]).includes(status);
}

export function isDecidedStatus(status: RequestStatus): boolean {
  return (DECIDED_STATUSES as readonly string[]).includes(status);
}

export function assertEditable(status: RequestStatus): void {
  if (isDecidedStatus(status)) {
    throw new AppError(
      409,
      "REQUEST_LOCKED",
      `Customer and item details are locked once a request reaches ${status}. Notes can still be added.`,
    );
  }
}

export function assertRemovable(status: RequestStatus): void {
  if (!(REMOVABLE_STATUSES as readonly string[]).includes(status)) {
    throw new AppError(
      409,
      "REMOVAL_NOT_ALLOWED",
      `Only Open or Rejected requests can be removed from the desk. This one is ${status}.`,
    );
  }
}

export function nextActionsFor(status: RequestStatus): RequestStatus[] {
  return [...ALLOWED_TRANSITIONS[status]];
}
