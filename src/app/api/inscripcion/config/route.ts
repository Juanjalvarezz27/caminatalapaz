import { NextResponse } from "next/server";
import { EVENT_CONFIG } from "@/config/event";
import { getLiveBcvRate } from "@/lib/bcv";
import { prisma } from "@/lib/prisma";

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
      paymentBank: EVENT_CONFIG.defaultPaymentInfo.bank,
      paymentAccountHolder: EVENT_CONFIG.defaultPaymentInfo.accountHolder,
      paymentAccountNumber: EVENT_CONFIG.defaultPaymentInfo.accountNumber,
      paymentPhone: EVENT_CONFIG.defaultPaymentInfo.phone,
      paymentIdNumber: EVENT_CONFIG.defaultPaymentInfo.idNumber,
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
