import {
  PrismaClient,
  RequestStatus,
  Resolution,
  ReturnReason,
} from "@prisma/client";

const prisma = new PrismaClient();

const customers = [
  ["Aisha Khan", "aisha.khan@email.com", "9876500001"],
  ["Rohan Mehta", "rohan.mehta@email.com", "9876500002"],
  ["Priya Nair", "priya.nair@email.com", "9876500003"],
  ["Dev Patel", "dev.patel@email.com", "9876500004"],
  ["Sara Ali", "sara.ali@email.com", "9876500005"],
  ["Vikram Joshi", "vikram.joshi@email.com", "9876500006"],
  ["Neha Gupta", "neha.gupta@email.com", "9876500007"],
  ["Arjun Rao", "arjun.rao@email.com", "9876500008"],
  ["Meera Iyer", "meera.iyer@email.com", "9876500009"],
  ["Kabir Shah", "kabir.shah@email.com", "9876500010"],
];

const items = [
  ["SKU-TEE-01", "Organic cotton tee"],
  ["SKU-JKT-12", "Denim jacket"],
  ["SKU-SHO-07", "Trail runners"],
  ["SKU-BAG-03", "Weekend tote"],
  ["SKU-HAT-02", "Wool beanie"],
  ["SKU-PNT-09", "Chino pants"],
  ["SKU-DRS-04", "Linen dress"],
  ["SKU-SOC-11", "Merino socks 3-pack"],
];

const reasons: ReturnReason[] = [
  "DAMAGED",
  "WRONG_ITEM",
  "SIZE_ISSUE",
  "NOT_AS_DESCRIBED",
  "CHANGED_MIND",
];

const statuses: RequestStatus[] = [
  "OPEN",
  "IN_REVIEW",
  "APPROVED",
  "REJECTED",
  "COMPLETED",
];

function daysAgo(n: number) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d;
}

async function main() {
  console.log("Clearing existing desk data…");
  await prisma.note.deleteMany();
  await prisma.returnRequest.deleteMany();
  await prisma.referenceCounter.deleteMany();
  await prisma.referenceCounter.create({ data: { id: 1, nextValue: 1 } });

  const total = 36;
  console.log(`Seeding ${total} requests…`);

  for (let i = 0; i < total; i++) {
    const customer = customers[i % customers.length];
    const item = items[i % items.length];
    const reason = reasons[i % reasons.length];
    const status = statuses[i % statuses.length];
    const orderId = `ORD-${1000 + i}`;
    // keep order+sku unique among live ones by tying sku to index
    const itemSku = `${item[0]}-${String(i).padStart(2, "0")}`;
    const createdAt = daysAgo(total - i);

    let resolution: Resolution | null = null;
    let refundAmount: number | null = null;

    if (status === "APPROVED" || status === "COMPLETED") {
      const options: Resolution[] = ["REFUND", "REPLACEMENT", "STORE_CREDIT"];
      resolution = options[i % 3];
      refundAmount = resolution === "REFUND" ? 499 + (i % 5) * 100 : null;
    }

    const reference = `RD-260301-${String(i + 1).padStart(4, "0")}`;

    const request = await prisma.returnRequest.create({
      data: {
        reference,
        customerName: customer[0],
        customerEmail: customer[1],
        customerPhone: customer[2],
        orderId,
        itemSku,
        itemName: item[1],
        quantity: (i % 3) + 1,
        reason,
        status,
        resolution,
        refundAmount,
        createdAt,
        updatedAt: createdAt,
      },
    });

    // Notes on roughly half the requests
    if (i % 2 === 0) {
      await prisma.note.create({
        data: {
          requestId: request.id,
          author: "Desk Agent",
          body: `Customer contacted about ${reason.replaceAll("_", " ").toLowerCase()}. Awaiting inspection.`,
          createdAt: daysAgo(total - i - 0.2),
        },
      });
    }

    if (status !== "OPEN" && i % 3 === 0) {
      await prisma.note.create({
        data: {
          requestId: request.id,
          author: "Lead Agent",
          body:
            status === "REJECTED"
              ? "Policy check failed — outside return window."
              : "Photos reviewed. Moving the case forward.",
          createdAt: daysAgo(total - i - 0.5),
        },
      });
    }
  }

  // Advance counter past seeded refs so new ones don't collide on same day key pattern
  await prisma.referenceCounter.update({
    where: { id: 1 },
    data: { nextValue: total + 1 },
  });

  const counts = await prisma.returnRequest.groupBy({
    by: ["status"],
    _count: true,
  });
  console.log("Seed complete. Status spread:", counts);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
