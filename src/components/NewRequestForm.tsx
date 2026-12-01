"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Alert } from "@/components/Alert";
import { ApiClientError, createRequest } from "@/lib/client-api";
import { REASONS } from "@/lib/constants";
import { labelReason } from "@/lib/format";

const empty = {
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  orderId: "",
  itemSku: "",
  itemName: "",
  quantity: "1",
  reason: "DAMAGED",
};

export function NewRequestForm() {
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setField(key: keyof typeof empty, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const created = await createRequest({
        ...form,
        customerPhone: form.customerPhone || null,
        quantity: Number(form.quantity),
      });
      router.push(`/requests/${created.id}`);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not create the request.",
      );
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error ? <Alert title="Request not created">{error}</Alert> : null}

      <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="font-display text-lg text-stone-900">Customer</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field
            label="Name"
            required
            value={form.customerName}
            onChange={(v) => setField("customerName", v)}
          />
          <Field
            label="Email"
            type="email"
            required
            value={form.customerEmail}
            onChange={(v) => setField("customerEmail", v)}
          />
          <Field
            label="Phone"
            value={form.customerPhone}
            onChange={(v) => setField("customerPhone", v)}
          />
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="font-display text-lg text-stone-900">Order & item</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field
            label="Order ID"
            required
            value={form.orderId}
            onChange={(v) => setField("orderId", v)}
          />
          <Field
            label="Item SKU"
            required
            value={form.itemSku}
            onChange={(v) => setField("itemSku", v)}
          />
          <Field
            label="Item name"
            required
            value={form.itemName}
            onChange={(v) => setField("itemName", v)}
            className="sm:col-span-2"
          />
          <Field
            label="Quantity"
            type="number"
            required
            min={1}
            value={form.quantity}
            onChange={(v) => setField("quantity", v)}
          />
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-stone-700">
              Reason <span className="text-rose-600">*</span>
            </span>
            <select
              required
              value={form.reason}
              onChange={(e) => setField("reason", e.target.value)}
              className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 outline-none focus:bg-white focus:ring-2 focus:ring-teal-700/30"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {labelReason(r)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <p className="text-xs text-stone-500">
        A unique reference is assigned automatically when you save — you never
        type it in.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-teal-800 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Raise request"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  min,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  min?: number;
  className?: string;
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block font-medium text-stone-700">
        {label}
        {required ? <span className="text-rose-600"> *</span> : null}
      </span>
      <input
        type={type}
        required={required}
        min={min}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-stone-300 bg-stone-50 px-3 py-2 outline-none focus:bg-white focus:ring-2 focus:ring-teal-700/30"
      />
    </label>
  );
}
