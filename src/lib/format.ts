import {
  REASON_LABELS,
  RESOLUTION_LABELS,
  STATUS_LABELS,
} from "@/lib/constants";
import type { RequestStatus, Resolution, ReturnReason } from "@prisma/client";

export function labelStatus(status: RequestStatus | string) {
  return STATUS_LABELS[status as RequestStatus] ?? status;
}

export function labelReason(reason: ReturnReason | string) {
  return REASON_LABELS[reason as ReturnReason] ?? reason;
}

export function labelResolution(resolution: Resolution | string | null) {
  if (!resolution) return "—";
  return RESOLUTION_LABELS[resolution as Resolution] ?? resolution;
}

export function formatMoney(amount: number | null | undefined) {
  if (amount == null) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
