export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-stone-300 bg-white/60 px-6 py-14 text-center">
      <p className="font-display text-lg text-stone-800">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
        {description}
      </p>
    </div>
  );
}
