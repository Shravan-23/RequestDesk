"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/Alert";
import { StatusBadge } from "@/components/StatusBadge";
import {
  ApiClientError,
  addNote,
  fetchRequest,
  removeRequest,
  transitionRequest,
  updateRequest,
} from "@/lib/client-api";
import { REASONS, RESOLUTIONS } from "@/lib/constants";
import {
  formatDate,
  formatMoney,
  labelReason,
  labelResolution,
  labelStatus,
} from "@/lib/format";
import type { ReturnRequestDto } from "@/lib/types";

export function RequestDetail({ id }: { id: string }) {
  const router = useRouter();
  const [request, setRequest] = useState<ReturnRequestDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionOk, setActionOk] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  const [approveOpen, setApproveOpen] = useState(false);
  const [resolution, setResolution] = useState("REFUND");
  const [refundAmount, setRefundAmount] = useState("");

  const [noteBody, setNoteBody] = useState("");
  const [noteAuthor, setNoteAuthor] = useState("Agent");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRequest(id);
      setRequest(data);
      setEditForm({
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone ?? "",
        orderId: data.orderId,
        itemSku: data.itemSku,
        itemName: data.itemName,
        quantity: String(data.quantity),
        reason: data.reason,
      });
    } catch (err) {
      setRequest(null);
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load this request.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function clearFlash() {
    setActionError(null);
    setActionOk(null);
  }

  async function runAction(
    fn: () => Promise<ReturnRequestDto | void>,
    okMsg: string,
  ) {
    clearFlash();
    setBusy(true);
    try {
      const result = await fn();
      if (result) {
        setRequest(result);
        setEditForm({
          customerName: result.customerName,
          customerEmail: result.customerEmail,
          customerPhone: result.customerPhone ?? "",
          orderId: result.orderId,
          itemSku: result.itemSku,
          itemName: result.itemName,
          quantity: String(result.quantity),
          reason: result.reason,
        });
      }
      setActionOk(okMsg);
      setEditing(false);
      setApproveOpen(false);
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "That action failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function onSaveEdit(e: FormEvent) {
    e.preventDefault();
    await runAction(
      () =>
        updateRequest(id, {
          ...editForm,
          customerPhone: editForm.customerPhone || null,
          quantity: Number(editForm.quantity),
        }),
      "Details updated.",
    );
  }

  async function onTransition(next: string) {
    if (next === "APPROVED") {
      setApproveOpen(true);
      clearFlash();
      return;
    }
    await runAction(
      () => transitionRequest(id, { status: next }),
      `Moved to ${labelStatus(next)}.`,
    );
  }

  async function onApprove(e: FormEvent) {
    e.preventDefault();
    await runAction(
      () =>
        transitionRequest(id, {
          status: "APPROVED",
          resolution,
          refundAmount: resolution === "REFUND" ? Number(refundAmount) : null,
        }),
      "Request approved.",
    );
  }

  async function onAddNote(e: FormEvent) {
    e.preventDefault();
    await runAction(
      () => addNote(id, { body: noteBody, author: noteAuthor }),
      "Note added.",
    );
    setNoteBody("");
  }

  async function onRemove() {
    if (
      !window.confirm(
        "Remove this request from the desk? The record stays in the database but agents won’t see it anymore.",
      )
    ) {
      return;
    }
    clearFlash();
    setBusy(true);
    try {
      await removeRequest(id);
      router.push("/");
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Could not remove the request.",
      );
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="panel p-8 text-center text-sm text-[var(--muted)]">
        Loading request…
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Alert title="Request unavailable">{error ?? "Not found."}</Alert>
        <Link
          href="/"
          className="text-sm font-medium text-[var(--accent)] hover:underline"
        >
          Back to desk
        </Link>
      </div>
    );
  }

  const canEdit = request.status === "OPEN" || request.status === "IN_REVIEW";
  const canRemove =
    request.status === "OPEN" || request.status === "REJECTED";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href="/"
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            ← Desk
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-semibold tracking-tight">
              {request.reference}
            </h1>
            <StatusBadge status={request.status} />
          </div>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Opened {formatDate(request.createdAt)} · Updated{" "}
            {formatDate(request.updatedAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {request.allowedTransitions.map((next) => (
            <button
              key={next}
              type="button"
              disabled={busy}
              onClick={() => onTransition(next)}
              className="btn btn-primary"
            >
              Move to {labelStatus(next)}
            </button>
          ))}
          {canEdit ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setEditing((v) => !v);
                clearFlash();
              }}
              className="btn btn-secondary"
            >
              {editing ? "Cancel edit" : "Edit details"}
            </button>
          ) : null}
          {canRemove ? (
            <button
              type="button"
              disabled={busy}
              onClick={onRemove}
              className="btn border border-[#f0c4c4] bg-[#fff5f5] text-[#7f1d1d] hover:bg-[#ffe8e8]"
            >
              Remove from desk
            </button>
          ) : null}
        </div>
      </div>

      {actionError ? <Alert title="Action refused">{actionError}</Alert> : null}
      {actionOk ? (
        <Alert tone="success" title="Done">
          {actionOk}
        </Alert>
      ) : null}

      {approveOpen ? (
        <form
          onSubmit={onApprove}
          className="rounded-[10px] border border-[#ead7a8] bg-[#fff8e8] p-4"
        >
          <h2 className="text-base font-semibold">Approve with a resolution</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Approval needs Refund, Replacement, or Store Credit. Refunds need an
            amount greater than zero.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block font-medium">Resolution</span>
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className="field !bg-white"
              >
                {RESOLUTIONS.map((r) => (
                  <option key={r} value={r}>
                    {labelResolution(r)}
                  </option>
                ))}
              </select>
            </label>
            {resolution === "REFUND" ? (
              <label className="text-sm">
                <span className="mb-1 block font-medium">
                  Refund amount (INR)
                </span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  className="field !bg-white"
                />
              </label>
            ) : null}
          </div>
          <div className="mt-3 flex gap-2">
            <button type="submit" disabled={busy} className="btn btn-primary">
              Confirm approval
            </button>
            <button
              type="button"
              onClick={() => setApproveOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {editing ? (
        <form onSubmit={onSaveEdit} className="panel p-4">
          <h2 className="text-base font-semibold">Edit customer & item</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {(
              [
                ["customerName", "Customer name"],
                ["customerEmail", "Email"],
                ["customerPhone", "Phone"],
                ["orderId", "Order ID"],
                ["itemSku", "Item SKU"],
                ["itemName", "Item name"],
                ["quantity", "Quantity"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="text-sm">
                <span className="mb-1 block font-medium">{label}</span>
                <input
                  type={key === "quantity" ? "number" : "text"}
                  min={key === "quantity" ? 1 : undefined}
                  required={key !== "customerPhone"}
                  value={editForm[key]}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  className="field"
                />
              </label>
            ))}
            <label className="text-sm">
              <span className="mb-1 block font-medium">Reason</span>
              <select
                value={editForm.reason}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, reason: e.target.value }))
                }
                className="field"
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>
                    {labelReason(r)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="btn btn-primary mt-4"
          >
            Save changes
          </button>
        </form>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          <section className="panel p-4">
            <h2 className="text-base font-semibold">Customer</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <Row label="Name" value={request.customerName} />
              <Row label="Email" value={request.customerEmail} />
              <Row label="Phone" value={request.customerPhone || "—"} />
            </dl>
          </section>
          <section className="panel p-4">
            <h2 className="text-base font-semibold">Item</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <Row label="Order" value={request.orderId} />
              <Row label="SKU" value={request.itemSku} />
              <Row label="Name" value={request.itemName} />
              <Row label="Qty" value={String(request.quantity)} />
              <Row label="Reason" value={labelReason(request.reason)} />
            </dl>
          </section>
          <section className="panel p-4 lg:col-span-2">
            <h2 className="text-base font-semibold">Resolution</h2>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
              <Row label="Outcome" value={labelResolution(request.resolution)} />
              <Row label="Refund" value={formatMoney(request.refundAmount)} />
              <Row label="Status" value={labelStatus(request.status)} />
            </dl>
          </section>
        </div>
      )}

      <section className="panel p-4">
        <h2 className="text-base font-semibold">Notes</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Notes can be added at any point. Once written they stay forever.
        </p>

        <ul className="mt-4 space-y-2.5">
          {(request.notes ?? []).length === 0 ? (
            <li className="rounded-md border border-dashed border-[var(--line)] px-3 py-4 text-sm text-[var(--muted)]">
              No notes yet.
            </li>
          ) : (
            (request.notes ?? []).map((note) => (
              <li
                key={note.id}
                className="rounded-md border border-[var(--line)] bg-[var(--soft)] px-3 py-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[var(--muted)]">
                  <span className="font-semibold text-[var(--foreground)]">
                    {note.author}
                  </span>
                  <span>{formatDate(note.createdAt)}</span>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm">
                  {note.body}
                </p>
              </li>
            ))
          )}
        </ul>

        <form
          onSubmit={onAddNote}
          className="mt-4 space-y-3 border-t border-[var(--line)] pt-4"
        >
          <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
            <label className="text-sm">
              <span className="mb-1 block font-medium">Author</span>
              <input
                required
                value={noteAuthor}
                onChange={(e) => setNoteAuthor(e.target.value)}
                className="field"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Note</span>
              <textarea
                required
                rows={3}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                className="field"
                placeholder="What did the customer say? What did you check?"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={busy || !noteBody.trim()}
            className="btn btn-secondary"
          >
            Add note
          </button>
        </form>
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-24 shrink-0 text-[var(--muted)]">{label}</dt>
      <dd className="min-w-0 break-words font-medium">{value}</dd>
    </div>
  );
}
