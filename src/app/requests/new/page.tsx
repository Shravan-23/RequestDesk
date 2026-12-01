import Link from "next/link";
import { NewRequestForm } from "@/components/NewRequestForm";

export default function NewRequestPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <Link href="/" className="text-sm text-teal-800 hover:underline">
          ← Desk
        </Link>
        <h1 className="mt-2 font-display text-3xl text-stone-900">
          Raise a request
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Capture the customer, order, item and reason. The system assigns the
          reference itself.
        </p>
      </div>
      <NewRequestForm />
    </div>
  );
}
