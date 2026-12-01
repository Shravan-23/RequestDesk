import { labelStatus } from "@/lib/format";

const STYLES: Record<string, string> = {
  OPEN: "bg-sky-50 text-sky-800 ring-sky-200",
  IN_REVIEW: "bg-amber-50 text-amber-900 ring-amber-200",
  APPROVED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  REJECTED: "bg-rose-50 text-rose-800 ring-rose-200",
  COMPLETED: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function StatusBadge({ status }: { status: string }) {
  const style = STYLES[status] ?? "bg-slate-50 text-slate-700 ring-slate-200";

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold tracking-wide ring-1 ring-inset ${style}`}
    >
      {labelStatus(status)}
    </span>
  );
}
