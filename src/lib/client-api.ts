import type { ApiErrorBody, ListResponse, ReturnRequestDto } from "@/lib/types";

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, body: ApiErrorBody) {
    super(body.error.message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = body.error.code;
    this.details = body.error.details;
  }
}

async function parse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    if (body?.error?.message) {
      throw new ApiClientError(res.status, body as ApiErrorBody);
    }
    throw new Error(`Request failed with ${res.status}`);
  }
  return body as T;
}

export async function fetchRequests(params: URLSearchParams) {
  const res = await fetch(`/api/requests?${params.toString()}`, {
    cache: "no-store",
  });
  return parse<ListResponse>(res);
}

export async function fetchRequest(id: string) {
  const res = await fetch(`/api/requests/${id}`, { cache: "no-store" });
  const body = await parse<{ data: ReturnRequestDto }>(res);
  return body.data;
}

export async function createRequest(payload: Record<string, unknown>) {
  const res = await fetch("/api/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parse<{ data: ReturnRequestDto }>(res);
  return body.data;
}

export async function updateRequest(
  id: string,
  payload: Record<string, unknown>,
) {
  const res = await fetch(`/api/requests/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parse<{ data: ReturnRequestDto }>(res);
  return body.data;
}

export async function transitionRequest(
  id: string,
  payload: Record<string, unknown>,
) {
  const res = await fetch(`/api/requests/${id}/transition`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parse<{ data: ReturnRequestDto }>(res);
  return body.data;
}

export async function addNote(
  id: string,
  payload: { body: string; author: string },
) {
  const res = await fetch(`/api/requests/${id}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parse<{ data: ReturnRequestDto }>(res);
  return body.data;
}

export async function removeRequest(id: string) {
  const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
  return parse<{ data: { id: string; removed: boolean } }>(res);
}
