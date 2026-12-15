import { fetchBcvRateWithFallback } from "@/config/bcv/providers";
import { formatCaracasIsoDate } from "@/config/dates";
import { prisma } from "@/lib/prisma";

export interface LiveBcvRate {
  rate: number;
  dateIso: string;
  source: "PRIMARY_API" | "FALLBACK_API" | "DATABASE";
}

const CACHE_TTL_MS = 15 * 60 * 1000;
const DB_REFRESH_TTL_MS = 60 * 60 * 1000;

let cachedQuote: {
  rate: number;
  dateIso: string;
  source: "PRIMARY_API" | "FALLBACK_API";
  caracasDay: string;
  fetchedAt: number;
} | null = null;

// Obtiene la tasa BCV oficial del día desde las APIs configuradas, con caché en memoria y respaldo en DB.
export async function getLiveBcvRate(
  dbRate?: number | null,
  dbDate?: Date | null,
  dbUpdatedAt?: Date | null,
): Promise<LiveBcvRate> {
  const now = new Date();
  const todayCaracas = formatCaracasIsoDate(now);

  if (
    cachedQuote &&
    cachedQuote.caracasDay === todayCaracas &&
    Date.now() - cachedQuote.fetchedAt < CACHE_TTL_MS
  ) {
    return {
      rate: cachedQuote.rate,
      dateIso: cachedQuote.dateIso,
      source: cachedQuote.source,
    };
  }

  // Si Neon se sincronizó hace menos de 1 hora, reutiliza la tasa guardada sin golpear la API externa en cada cold start.
  if (
    dbRate &&
    dbRate > 0 &&
    dbRate !== 50 &&
    dbDate &&
    dbUpdatedAt &&
    now.getTime() - dbUpdatedAt.getTime() < DB_REFRESH_TTL_MS
  ) {
    return {
      rate: dbRate,
      dateIso: dbDate.toISOString(),
      source: "DATABASE",
    };
  }

  try {
    const result = await fetchBcvRateWithFallback({ now });
    const parsedRate = Number(Number(result.quote.value).toFixed(4));
    const dateIso = `${result.quote.effectiveDate}T12:00:00.000Z`;

    cachedQuote = {
      rate: parsedRate,
      dateIso,
      source: result.source,
      caracasDay: todayCaracas,
      fetchedAt: Date.now(),
    };

    // Sincroniza en segundo plano la última tasa obtenida en EventSettings.
    void prisma.eventSettings
      .update({
        where: { id: 1 },
        data: {
          bcvRate: parsedRate,
          bcvRateDate: new Date(dateIso),
        },
      })
      .catch(() => undefined);

    return {
      rate: parsedRate,
      dateIso,
      source: result.source,
    };
  } catch (error) {
    console.warn("No se pudo consultar la tasa BCV automática; usando respaldo DB:", error);
    return {
      rate: dbRate && dbRate > 0 ? dbRate : 50,
      dateIso: (dbDate ?? now).toISOString(),
      source: "DATABASE",
    };
  }
}
