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
      <p className="mt-1.5 text-sm font-medium text-white/75">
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
    <div className="mt-2 flex flex-wrap items-center gap-2.5">
      <span className="inline-flex items-center rounded-full bg-[#1FB5D6]/20 px-3.5 py-1 text-sm font-extrabold text-[#1FB5D6]">
        Bs. {vesTotal}
      </span>
      <span className="text-xs font-medium text-white/70">
        Tasa BCV: {bcvRate.toFixed(2)}
        {bcvDate ? ` (${bcvDate.toLocaleDateString("es-VE")})` : ""}
      </span>
    </div>
  );
}
