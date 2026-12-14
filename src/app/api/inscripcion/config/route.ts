import { NextResponse } from "next/server";
import { EVENT_CONFIG } from "@/config/event";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [settings, activeCount] = await Promise.all([
      prisma.eventSettings.findUnique({ where: { id: 1 } }),
      prisma.registration.count({
        where: { status: { in: ["PENDING", "APPROVED"] } },
      }),
    ]);

    const bcvRate = settings ? Number(settings.bcvRate) : 50;
    const remainingSpots = Math.max(0, EVENT_CONFIG.maxCapacity - activeCount);

    return NextResponse.json({
      bcvRate,
      bcvRateDate: settings
        ? settings.bcvRateDate.toISOString()
        : new Date().toISOString(),
      paymentBank:
        settings?.paymentBank ?? EVENT_CONFIG.defaultPaymentInfo.bank,
      paymentPhone:
        settings?.paymentPhone ?? EVENT_CONFIG.defaultPaymentInfo.phone,
      paymentIdNumber:
        settings?.paymentIdNumber ?? EVENT_CONFIG.defaultPaymentInfo.idNumber,
      registrationsOpen: settings ? settings.registrationsOpen : true,
      remainingSpots,
      maxCapacity: EVENT_CONFIG.maxCapacity,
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
