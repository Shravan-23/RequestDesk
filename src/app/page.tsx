import { Suspense } from "react";
import { RequestList } from "@/components/RequestList";

export default function HomePage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
            Desk
          </h1>
          <p className="mt-1 max-w-xl text-sm text-[var(--muted)]">
            Search the queue, open a case, move it through review. Filtering and
            paging stay on the server.
          </p>
        </div>
      </div>
      <Suspense
        fallback={
          <div className="panel p-8 text-center text-sm text-[var(--muted)]">
            Loading desk…
          </div>
        }
      >
        <RequestList />
      </Suspense>
    </div>
  );
}
