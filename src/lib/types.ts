export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export type ReturnRequestDto = {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  orderId: string;
  itemSku: string;
  itemName: string;
  quantity: number;
  reason: string;
  status: string;
  resolution: string | null;
  refundAmount: number | null;
  createdAt: string;
  updatedAt: string;
  allowedTransitions: string[];
  noteCount?: number;
  notes?: Array<{
    id: string;
    body: string;
    author: string;
    createdAt: string;
  }>;
};

export type ListResponse = {
  data: ReturnRequestDto[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    pageCount: number;
  };
};
