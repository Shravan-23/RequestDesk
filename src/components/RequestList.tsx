"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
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

  const [qInput, setQInput] = useState(searchParams.get("q") ?? "");
  const debouncedQ = useDebouncedValue(qInput, 400);
  const status = searchParams.get("status") ?? "";
  const reason = searchParams.get("reason") ?? "";
  const sort = searchParams.get("sort") ?? "createdAt";
  const order = searchParams.get("order") ?? "desc";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncUrl = useCallback(
    (next: Partial<{ q: string; status: string; reason: string; sort: string; order: string; page: number }>) => {
      const params = buildParams({
        q: next.q ?? debouncedQ,
        status: next.status ?? status,
        reason: next.reason ?? reason,
        sort: next.sort ?? sort,
        order: next.order ?? order,
        page: next.page ?? page,
      });
      router.replace(`/?${params.toString()}`);
    },
    [debouncedQ, status, reason, sort, order, page, router],
  );

  useEffect(() => {
    const currentQ = searchParams.get("q") ?? "";
    if (debouncedQ !== currentQ) {
      syncUrl({ q: debouncedQ, page: 1 });
    }
    // intentionally only react to debounced search
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  const queryKey = useMemo(
    () =>
      buildParams({
        q: searchParams.get("q") ?? "",
        status,
        reason,
        sort,
        order,
        page,
      }).toString(),
    [searchParams, status, reason, sort, order, page],
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchRequests(new URLSearchParams(queryKey));
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Could not load requests. Try again.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [queryKey]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-4">
          <label className="md:col-span-2">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">
              Search
            </span>
            <input
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Customer, order, or reference…"
              className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-sm outline-none ring-teal-700/30 focus:bg-white focus:ring-2"
            />
          </label>

          <label>
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">
              Status
            </span>
            <select
              value={status}
              onChange={(e) => syncUrl({ status: e.target.value, page: 1 })}
              className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-teal-700/30"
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
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500">
              Reason
            </span>
            <select
              value={reason}
              onChange={(e) => syncUrl({ reason: e.target.value, page: 1 })}
              className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-teal-700/30"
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

        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2 text-stone-600">
            Sort
            <select
              value={sort}
              onChange={(e) => syncUrl({ sort: e.target.value, page: 1 })}
              className="rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm"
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
            className="rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-stone-700 hover:bg-stone-50"
          >
            {order === "asc" ? "Ascending" : "Descending"}
          </button>
          {(qInput || status || reason) && (
            <button
              type="button"
              onClick={() => {
                setQInput("");
                router.replace("/");
              }}
              className="text-teal-800 underline-offset-2 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {error ? <Alert title="Couldn’t load the desk">{error}</Alert> : null}

      {loading ? (
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          Loading requests…
        </div>
      ) : null}

      {!loading && data && data.data.length === 0 ? (
        <EmptyState
          title="No requests match"
          description="Try a different search, clear the filters, or raise a new return request."
        />
      ) : null}

      {!loading && data && data.data.length > 0 ? (
        <>
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <div className="hidden grid-cols-[1.1fr_1.2fr_1fr_0.8fr_0.9fr_1fr] gap-3 border-b border-stone-200 bg-stone-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500 md:grid">
              <span>Reference</span>
              <span>Customer</span>
              <span>Order / Item</span>
              <span>Reason</span>
              <span>Status</span>
              <span>Opened</span>
            </div>
            <ul className="divide-y divide-stone-100">
              {data.data.map((row) => (
                <li key={row.id}>
                  <Link
                    href={`/requests/${row.id}`}
                    className="grid gap-2 px-4 py-3 transition hover:bg-teal-50/40 md:grid-cols-[1.1fr_1.2fr_1fr_0.8fr_0.9fr_1fr] md:items-center md:gap-3"
                  >
                    <div>
                      <p className="font-mono text-sm font-semibold text-teal-900">
                        {row.reference}
                      </p>
                      <p className="text-xs text-stone-500 md:hidden">
                        {formatDate(row.createdAt)}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-stone-900">
                        {row.customerName}
                      </p>
                      <p className="truncate text-xs text-stone-500">
                        {row.customerEmail}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm text-stone-800">
                        {row.orderId}
                      </p>
                      <p className="truncate text-xs text-stone-500">
                        {row.itemName} ×{row.quantity}
                      </p>
                    </div>
                    <p className="text-sm text-stone-700">
                      {labelReason(row.reason)}
                    </p>
                    <div>
                      <StatusBadge status={row.status} />
                    </div>
                    <p className="hidden text-sm text-stone-600 md:block">
                      {formatDate(row.createdAt)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-stone-600">
            <p>
              {data.meta.total} request{data.meta.total === 1 ? "" : "s"} · page{" "}
              {data.meta.page} of {data.meta.pageCount}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => syncUrl({ page: page - 1 })}
                className="rounded-md border border-stone-300 bg-white px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= data.meta.pageCount}
                onClick={() => syncUrl({ page: page + 1 })}
                className="rounded-md border border-stone-300 bg-white px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
