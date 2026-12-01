import Link from "next/link";

export function AppHeader() {
  return (
    <header className="border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--background)_88%,white)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link href="/" className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight text-[var(--foreground)] sm:text-xl">
              ReturnDesk
            </span>
            <span className="hidden text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)] sm:inline">
              Ops
            </span>
          </div>
          <p className="truncate text-xs text-[var(--muted)]">
            Returns & replacements queue
          </p>
        </Link>
        <Link href="/requests/new" className="btn btn-primary shrink-0">
          New request
        </Link>
      </div>
    </header>
  );
}
