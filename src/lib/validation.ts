import { z } from "zod";
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  REASONS,
  RESOLUTIONS,
  SORTABLE_FIELDS,
  STATUSES,
} from "@/lib/constants";

export const createRequestSchema = z.object({
  customerName: z.string().trim().min(1, "Customer name is required").max(120),
  customerEmail: z.string().trim().email("Valid email is required").max(160),
  customerPhone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  orderId: z.string().trim().min(1, "Order ID is required").max(80),
  itemSku: z.string().trim().min(1, "Item SKU is required").max(80),
  itemName: z.string().trim().min(1, "Item name is required").max(160),
  quantity: z.coerce.number().int().min(1).max(999),
  reason: z.enum(REASONS),
});

export const updateRequestSchema = createRequestSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: "Provide at least one field to update." },
);

export const transitionSchema = z.object({
  status: z.enum(STATUSES),
  resolution: z.enum(RESOLUTIONS).optional().nullable(),
  refundAmount: z.coerce.number().optional().nullable(),
});


export const noteSchema = z.object({
  body: z.string().trim().min(1, "Note cannot be empty").max(4000),
  author: z.string().trim().min(1, "Author is required").max(80),
});

export const listQuerySchema = z.object({
  q: z.string().trim().optional().default(""),
  status: z.enum(STATUSES).optional(),
  reason: z.enum(REASONS).optional(),
  sort: z.enum(SORTABLE_FIELDS).optional().default("createdAt"),
  order: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PAGE_SIZE)
    .optional()
    .default(DEFAULT_PAGE_SIZE),
});
