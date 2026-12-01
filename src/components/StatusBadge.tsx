import { labelStatus } from "@/lib/format";

const STYLES: Record<string, string> = {
  OPEN: "bg-[#e8f2ff] text-[#1d4f86]",
  IN_REVIEW: "bg-[#fff1d6] text-[#8a5a00]",
  APPROVED: "bg-[#e5f5ea] text-[#1f6b3a]",
  REJECTED: "bg-[#fde8e8] text-[#9b2c2c]",
  COMPLETED: "bg-[#ecefec] text-[#3f4a44]",
};

export function StatusBadge({ status }: { status: string }) {
  const style = STYLES[status] ?? "bg-[#ecefec] text-[#3f4a44]";

  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold tracking-wide ${style}`}
    >
      {labelStatus(status)}
    </span>
  );
}
