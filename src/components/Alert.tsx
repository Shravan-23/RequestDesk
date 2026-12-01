export function Alert({
  tone = "error",
  title,
  children,
}: {
  tone?: "error" | "info" | "success";
  title?: string;
  children: React.ReactNode;
}) {
  const tones = {
    error: "border-[#f0c4c4] bg-[#fff5f5] text-[#7f1d1d]",
    info: "border-[#c9dbf0] bg-[#f3f8ff] text-[#1e3a5f]",
    success: "border-[#c4e0cc] bg-[#f3faf5] text-[#1f4d30]",
  };

  return (
    <div className={`rounded-md border px-3 py-2.5 text-sm ${tones[tone]}`}>
      {title ? <p className="mb-0.5 font-semibold">{title}</p> : null}
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}
