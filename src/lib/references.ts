import { prisma } from "@/lib/db";

/** Human-readable refs like RD-260301-0042. Generated server-side only. */
export async function nextReference(): Promise<string> {
  const now = new Date();
  const y = String(now.getUTCFullYear()).slice(2);
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const dayKey = `${y}${m}${d}`;

  const counter = await prisma.$transaction(async (tx) => {
    const existing = await tx.referenceCounter.findUnique({ where: { id: 1 } });
    if (!existing) {
      return tx.referenceCounter.create({
        data: { id: 1, nextValue: 2 },
      });
    }
    return tx.referenceCounter.update({
      where: { id: 1 },
      data: { nextValue: { increment: 1 } },
    });
  });

  // update returns the new value; create seeded nextValue=2 so used = 1
  const used = counter.nextValue - 1;
  return `RD-${dayKey}-${String(used).padStart(4, "0")}`;
}
