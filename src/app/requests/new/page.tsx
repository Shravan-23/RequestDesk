import Link from "next/link";
import { NewRequestForm } from "@/components/NewRequestForm";

export default function NewRequestPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <Link
          href="/"
          className="text-sm font-medium text-[var(--accent)] hover:underline"
        >
          ← Desk
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Raise a request
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Capture the customer, order, item and reason. The system assigns the
          reference itself.
        </p>
      </div>
      <NewRequestForm />
    </div>
  );
}
