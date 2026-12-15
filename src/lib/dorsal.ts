import type { Prisma } from "@/generated/prisma/client";

// Busca el menor número de dorsal disponible desde 0 (000) en adelante dentro de una transacción.
export async function findLowestFreeDorsal(
  tx: Prisma.TransactionClient,
): Promise<number> {
  const assigned = await tx.registration.findMany({
    where: { dorsal: { not: null } },
    select: { dorsal: true },
    orderBy: { dorsal: "asc" },
  });

  const used = new Set<number>();
  for (const row of assigned) {
    if (row.dorsal != null) {
      used.add(row.dorsal);
    }
  }

  for (let num = 0; ; num += 1) {
    if (!used.has(num)) {
      return num;
    }
  }
}
