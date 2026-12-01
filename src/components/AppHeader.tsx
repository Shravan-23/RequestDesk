import Link from "next/link";

export function AppHeader() {
  return (
    <header className="border-b border-stone-200 bg-[#f7f4ef]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="group min-w-0">
          <p className="font-display text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl">
            ReturnDesk
          </p>
          <p className="truncate text-xs text-stone-500 group-hover:text-stone-700">
            Returns & replacements for a small store
          </p>
        </Link>
        <Link
          href="/requests/new"
          className="shrink-0 rounded-md bg-teal-800 px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-teal-700"
        >
          New request
        </Link>
      </div>
    </header>
  );
}
