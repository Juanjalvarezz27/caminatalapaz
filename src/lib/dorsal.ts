import { EVENT_CONFIG } from "@/config/event";
import type { Prisma } from "@/generated/prisma/client";

// Busca el menor número de dorsal disponible entre 1 y 500 dentro de una transacción.
export async function findLowestFreeDorsal(
  tx: Prisma.TransactionClient,
): Promise<number | null> {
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

  for (let num = 1; num <= EVENT_CONFIG.maxCapacity; num += 1) {
    if (!used.has(num)) {
      return num;
    }
  }

  return null;
}
