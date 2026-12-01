import { Suspense } from "react";
import { RequestList } from "@/components/RequestList";

export default function HomePage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl text-stone-900 sm:text-4xl">
          Desk
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-stone-600 sm:text-base">
          Find a return, filter the queue, and open a request to move it along.
          Search, filters, sort and paging all run on the server.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            Loading desk…
          </div>
        }
      >
        <RequestList />
      </Suspense>
    </div>
  );
}
