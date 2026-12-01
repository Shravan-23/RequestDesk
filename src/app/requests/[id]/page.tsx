import { Suspense } from "react";
import { RequestDetail } from "@/components/RequestDetail";

type Props = { params: Promise<{ id: string }> };

async function Detail({ params }: Props) {
  const { id } = await params;
  return <RequestDetail id={id} />;
}

export default function RequestPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="panel p-8 text-center text-sm text-[var(--muted)]">
          Loading request…
        </div>
      }
    >
      <Detail {...props} />
    </Suspense>
  );
}
