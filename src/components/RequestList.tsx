"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert } from "@/components/Alert";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ApiClientError, fetchRequests } from "@/lib/client-api";
import { REASONS, STATUSES } from "@/lib/constants";
import { formatDate, labelReason, labelStatus } from "@/lib/format";
import type { ListResponse } from "@/lib/types";

function buildParams(input: {
  q: string;
  status: string;
  reason: string;
  sort: string;
  order: string;
  page: number;
}) {
  const params = new URLSearchParams();
  if (input.q) params.set("q", input.q);
  if (input.status) params.set("status", input.status);
  if (input.reason) params.set("reason", input.reason);
  params.set("sort", input.sort);
  params.set("order", input.order);
  params.set("page", String(input.page));
  params.set("pageSize", "10");
  return params;
}

export function RequestList() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlQ = searchParams.get("q") ?? "";
  const status = searchParams.get("status") ?? "";
  const reason = searchParams.get("reason") ?? "";
  const sort = searchParams.get("sort") ?? "createdAt";
  const order = searchParams.get("order") ?? "desc";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const [qInput, setQInput] = useState(urlQ);
  const debouncedQ = useDebouncedValue(qInput, 400);

  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  // Keep input in sync if filters are cleared via URL
  useEffect(() => {
    setQInput(urlQ);
  }, [urlQ]);

  const syncUrl = useCallback(
    (next: Partial<{
      q: string;
      status: string;
      reason: string;
      sort: string;
      order: string;
      page: number;
    }>) => {
      const params = buildParams({
        q: next.q ?? debouncedQ,
        status: next.status ?? status,
        reason: next.reason ?? reason,
        sort: next.sort ?? sort,
        order: next.order ?? order,
        page: next.page ?? page,
      });
      const nextUrl = `/?${params.toString()}`;
      const current = `${window.location.pathname}${window.location.search}`;
      if (current !== nextUrl) {
        router.replace(nextUrl);
      }
    },
    [debouncedQ, status, reason, sort, order, page, router],
  );

  useEffect(() => {
    if (debouncedQ !== urlQ) {
      syncUrl({ q: debouncedQ, page: 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  const queryKey = useMemo(
    () =>
      buildParams({
        q: urlQ,
        status,
        reason,
        sort,
        order,
        page,
      }).toString(),
    [urlQ, status, reason, sort, order, page],
  );

  useEffect(() => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);

    fetchRequests(new URLSearchParams(queryKey))
      .then((result) => {
        if (id !== requestId.current) return;
        setData(result);
      })
      .catch((err) => {
        if (id !== requestId.current) return;
        setData(null);
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load requests. Try again.",
        );
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
  }, [queryKey]);

  const rangeLabel = useMemo(() => {
    if (!data || data.meta.total === 0) return "0 results";
    const start = (data.meta.page - 1) * data.meta.pageSize + 1;
    const end = Math.min(data.meta.page * data.meta.pageSize, data.meta.total);
    return `Showing ${start}–${end} of ${data.meta.total}`;
  }, [data]);

  const hasFilters = Boolean(qInput || status || reason);

  return (
    <div className="space-y-3">
      <div className="panel p-3 sm:p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,0.85fr))]">
          <label className="sm:col-span-2 lg:col-span-1">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Search
            </span>
            <input
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Customer, order, or reference"
              className="field"
            />
          </label>

          <label>
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Status
            </span>
            <select
              value={status}
              onChange={(e) => syncUrl({ status: e.target.value, page: 1 })}
              className="field"
            >
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {labelStatus(s)}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Reason
            </span>
            <select
              value={reason}
              onChange={(e) => syncUrl({ reason: e.target.value, page: 1 })}
              className="field"
            >
              <option value="">All reasons</option>
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {labelReason(r)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-3 text-sm">
          <label className="flex items-center gap-2 text-[var(--muted)]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
              Sort
            </span>
            <select
              value={sort}
              onChange={(e) => syncUrl({ sort: e.target.value, page: 1 })}
              className="field !w-auto !py-1.5"
            >
              <option value="createdAt">Created</option>
              <option value="updatedAt">Updated</option>
              <option value="reference">Reference</option>
              <option value="customerName">Customer</option>
              <option value="status">Status</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() =>
              syncUrl({ order: order === "asc" ? "desc" : "asc", page: 1 })
            }
            className="btn btn-secondary !py-1.5"
          >
            {order === "asc" ? "Oldest first" : "Newest first"}
          </button>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setQInput("");
                router.replace("/");
              }}
              className="ml-auto text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {error ? <Alert title="Couldn’t load the desk">{error}</Alert> : null}

      {loading && !data ? (
        <div className="panel p-8 text-center text-sm text-[var(--muted)]">
          Loading requests…
        </div>
      ) : null}

      {!loading && data && data.data.length === 0 ? (
        <EmptyState
          title="No requests match"
          description="Try a different search, clear the filters, or raise a new return request."
        />
      ) : null}

      {data && data.data.length > 0 ? (
        <div className={`panel overflow-hidden ${loading ? "opacity-70" : ""}`}>
          <div className="hidden grid-cols-[1.15fr_1.25fr_1.1fr_0.9fr_0.85fr_1fr] gap-3 border-b border-[var(--line)] bg-[var(--soft)] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)] md:grid">
            <span>Reference</span>
            <span>Customer</span>
            <span>Order / Item</span>
            <span>Reason</span>
            <span>Status</span>
            <span>Opened</span>
          </div>

          <ul className="divide-y divide-[var(--line)]">
            {data.data.map((row) => (
              <li key={row.id}>
                <Link
                  href={`/requests/${row.id}`}
                  className="grid gap-1.5 px-4 py-3.5 transition hover:bg-[var(--soft)] md:grid-cols-[1.15fr_1.25fr_1.1fr_0.9fr_0.85fr_1fr] md:items-center md:gap-3"
                >
                  <div>
                    <p className="font-mono text-sm font-semibold text-[var(--accent)]">
                      {row.reference}
                    </p>
                    <p className="text-xs text-[var(--muted)] md:hidden">
                      {formatDate(row.createdAt)}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {row.customerName}
                    </p>
                    <p className="truncate text-xs text-[var(--muted)]">
                      {row.customerEmail}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm">{row.orderId}</p>
                    <p className="truncate text-xs text-[var(--muted)]">
                      {row.itemName} ×{row.quantity}
                    </p>
                  </div>
                  <p className="text-sm">{labelReason(row.reason)}</p>
                  <div>
                    <StatusBadge status={row.status} />
                  </div>
                  <p className="hidden text-sm text-[var(--muted)] md:block">
                    {formatDate(row.createdAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3 border-t border-[var(--line)] bg-[var(--soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[var(--muted)]">
              <span className="font-medium text-[var(--foreground)]">
                {rangeLabel}
              </span>
              <span className="mx-2 opacity-40">·</span>
              Page {data.meta.page} of {data.meta.pageCount}
              {loading ? (
                <span className="ml-2 text-[var(--accent)]">Updating…</span>
              ) : null}
            </p>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:flex">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => syncUrl({ page: page - 1 })}
                className="btn btn-secondary"
                aria-label="Previous page"
              >
                ← Previous
              </button>
              <span className="inline-flex min-w-10 items-center justify-center rounded border border-[var(--line)] bg-white px-3 py-2 text-sm font-semibold tabular-nums">
                {data.meta.page}
              </span>
              <button
                type="button"
                disabled={page >= data.meta.pageCount || loading}
                onClick={() => syncUrl({ page: page + 1 })}
                className="btn btn-secondary"
                aria-label="Next page"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
