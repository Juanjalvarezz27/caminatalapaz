import { NextResponse } from "next/server";
import { EVENT_CONFIG } from "@/config/event";
import { getAdminSession } from "@/lib/auth";
import { getLiveBcvRate } from "@/lib/bcv";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const [registrations, settings] = await Promise.all([
      prisma.registration.findMany({
        orderBy: [{ createdAt: "desc" }],
        select: {
          id: true,
          code: true,
          fullName: true,
          documentId: true,
          birthDate: true,
          ageAtEvent: true,
          sex: true,
          category: true,
          phone: true,
          email: true,
          state: true,
          municipality: true,
          club: true,
          bloodType: true,
          medicalNotes: true,
          emergencyName: true,
          emergencyPhone: true,
          guardianName: true,
          guardianDocument: true,
          guardianPhone: true,
          guardianAuthorized: true,
          isCourtesy: true,
          courtesyCode: { select: { code: true } },
          amountUsd: true,
          amountVes: true,
          bcvRateUsed: true,
          paymentRef: true,
          paymentDate: true,
          receiptUrl: true,
          receiptMime: true,
          status: true,
          rejectionReason: true,
          dorsal: true,
          deliveredAt: true,
          deliveredBy: { select: { name: true, username: true } },
          isManual: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.eventSettings.findUnique({ where: { id: 1 } }),
    ]);

    let approved = 0;
    let pending = 0;
    let rejected = 0;
    let cancelled = 0;
    let delivered = 0;
    let undeliveredAssigned = 0;

    const byCategory = {
      LIBRE_MASCULINO: 0,
      LIBRE_FEMENINO: 0,
      ADULTOS_MAYORES: 0,
    };
    const bySex = {
      MASCULINO: 0,
      FEMENINO: 0,
    };

    for (const r of registrations) {
      if (r.status === "APPROVED") approved += 1;
      else if (r.status === "PENDING") pending += 1;
      else if (r.status === "REJECTED") rejected += 1;
      else if (r.status === "CANCELLED") cancelled += 1;

      if (r.status === "PENDING" || r.status === "APPROVED") {
        byCategory[r.category] += 1;
        bySex[r.sex] += 1;
      }

      if (r.dorsal != null) {
        if (r.deliveredAt) delivered += 1;
        else undeliveredAssigned += 1;
      }
    }

    const liveBcv = await getLiveBcvRate(
      settings ? Number(settings.bcvRate) : null,
      settings?.bcvRateDate ?? null,
      settings?.updatedAt ?? null,
    );

    const activeTotal = approved + pending;

    return NextResponse.json({
      summary: {
        maxCapacity: null,
        activeTotal,
        remainingSpots: null,
        approved,
        pending,
        rejected,
        cancelled,
        delivered,
        undeliveredAssigned,
        byCategory,
        bySex,
      },
      registrations: registrations.map((r) => ({
        ...r,
        amountUsd: Number(r.amountUsd),
        amountVes: r.amountVes != null ? Number(r.amountVes) : null,
        bcvRateUsed: r.bcvRateUsed != null ? Number(r.bcvRateUsed) : null,
        birthDate: r.birthDate.toISOString().slice(0, 10),
        paymentDate: r.paymentDate
          ? r.paymentDate.toISOString().slice(0, 10)
          : null,
        deliveredAt: r.deliveredAt ? r.deliveredAt.toISOString() : null,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
      settings: settings
        ? {
            ...settings,
            bcvRate: liveBcv.rate,
            bcvRateDate: liveBcv.dateIso.slice(0, 10),
          }
        : {
            id: 1,
            bcvRate: liveBcv.rate,
            bcvRateDate: liveBcv.dateIso.slice(0, 10),
            paymentBank: EVENT_CONFIG.defaultPaymentInfo.bank,
            paymentPhone: EVENT_CONFIG.defaultPaymentInfo.phone,
            paymentIdNumber: EVENT_CONFIG.defaultPaymentInfo.idNumber,
            registrationsOpen: true,
          },
      courtesyCodes: [],
      sponsors: [],
      admins: [],
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error cargando dashboard del comité:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar los datos desde Neon." },
      { status: 503 },
    );
  }
}
