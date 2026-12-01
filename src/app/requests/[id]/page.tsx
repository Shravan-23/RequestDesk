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
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          Loading request…
        </div>
      }
    >
      <Detail {...props} />
    </Suspense>
  );
}
