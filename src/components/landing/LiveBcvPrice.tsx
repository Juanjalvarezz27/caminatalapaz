import { connection } from "next/server";
import { EVENT_CONFIG } from "@/config/event";
import { prisma } from "@/lib/prisma";

export async function LiveBcvPrice() {
  await connection();

  let bcvRate: number | null = null;
  let bcvDate: Date | null = null;

  try {
    const settings = await prisma.eventSettings.findUnique({
      where: { id: 1 },
      select: { bcvRate: true, bcvRateDate: true },
    });
    if (settings) {
      bcvRate = Number(settings.bcvRate);
      bcvDate = settings.bcvRateDate;
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Error de BD";
    console.warn("Tasa BCV no disponible temporalmente:", msg);
  }

  if (bcvRate == null) {
    return (
      <p className="mt-2 text-sm font-semibold text-white/90">
        Calculado en bolívares según la tasa BCV vigente al inscribirte.
      </p>
    );
  }

  const vesTotal = (EVENT_CONFIG.entryFeeUsd * bcvRate).toLocaleString(
    "es-VE",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  );

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center rounded-full bg-[#14235C] px-4 py-1.5 text-base font-extrabold text-white shadow-sm">
        Bs. {vesTotal}
      </span>
      <span className="text-xs font-semibold text-white/90">
        Tasa BCV: {bcvRate.toFixed(2)}
        {bcvDate ? ` (${bcvDate.toLocaleDateString("es-VE")})` : ""}
      </span>
    </div>
  );
}
