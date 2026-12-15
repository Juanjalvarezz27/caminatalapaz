import { NextResponse } from "next/server";
import { EVENT_CONFIG } from "@/config/event";
import { getLiveBcvRate } from "@/lib/bcv";
import { prisma } from "@/lib/prisma";

function resolvePaymentField(dbValue: string | null | undefined, fallback: string): string {
  if (!dbValue || dbValue.trim().startsWith("[PENDIENTE")) {
    return fallback;
  }
  return dbValue;
}

export async function GET() {
  try {
    const settings = await prisma.eventSettings.findUnique({ where: { id: 1 } });
    const liveBcv = await getLiveBcvRate(
      settings ? Number(settings.bcvRate) : null,
      settings?.bcvRateDate ?? null,
      settings?.updatedAt ?? null,
    );

    return NextResponse.json({
      bcvRate: liveBcv.rate,
      bcvRateDate: liveBcv.dateIso,
      bcvSource: liveBcv.source,
      paymentBank: resolvePaymentField(
        settings?.paymentBank,
        EVENT_CONFIG.defaultPaymentInfo.bank,
      ),
      paymentPhone: resolvePaymentField(
        settings?.paymentPhone,
        EVENT_CONFIG.defaultPaymentInfo.phone,
      ),
      paymentIdNumber: resolvePaymentField(
        settings?.paymentIdNumber,
        EVENT_CONFIG.defaultPaymentInfo.idNumber,
      ),
      registrationsOpen: settings ? settings.registrationsOpen : true,
      remainingSpots: null,
      maxCapacity: null,
      entryFeeUsd: EVENT_CONFIG.entryFeeUsd,
    });
  } catch (error) {
    console.error("Error cargando configuración pública de inscripción:", error);
    return NextResponse.json(
      {
        error:
          "No se pudo conectar con la base de datos para consultar la configuración vigente.",
      },
      { status: 503 },
    );
  }
}
