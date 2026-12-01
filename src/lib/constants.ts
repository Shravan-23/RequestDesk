export const STATUSES = [
  "OPEN",
  "IN_REVIEW",
  "APPROVED",
  "REJECTED",
  "COMPLETED",
] as const;

export const REASONS = [
  "DAMAGED",
  "WRONG_ITEM",
  "SIZE_ISSUE",
  "NOT_AS_DESCRIBED",
  "CHANGED_MIND",
] as const;

export const RESOLUTIONS = ["REFUND", "REPLACEMENT", "STORE_CREDIT"] as const;

export const FINAL_STATUSES = ["REJECTED", "COMPLETED"] as const;
export const DECIDED_STATUSES = ["APPROVED", "REJECTED", "COMPLETED"] as const;
export const REMOVABLE_STATUSES = ["OPEN", "REJECTED"] as const;

export const STATUS_LABELS: Record<(typeof STATUSES)[number], string> = {
  OPEN: "Open",
  IN_REVIEW: "In Review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  COMPLETED: "Completed",
};

export const REASON_LABELS: Record<(typeof REASONS)[number], string> = {
  DAMAGED: "Damaged",
  WRONG_ITEM: "Wrong Item",
  SIZE_ISSUE: "Size Issue",
  NOT_AS_DESCRIBED: "Not As Described",
  CHANGED_MIND: "Changed Mind",
};

export const RESOLUTION_LABELS: Record<(typeof RESOLUTIONS)[number], string> = {
  REFUND: "Refund",
  REPLACEMENT: "Replacement",
  STORE_CREDIT: "Store Credit",
};

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;

export const SORTABLE_FIELDS = [
  "createdAt",
  "updatedAt",
  "reference",
  "customerName",
  "status",
] as const;
