import { NextResponse } from "next/server";
import { z } from "zod";
import { EVENT_CONFIG } from "@/config/event";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const settingsSchema = z.object({
  bcvRate: z.number().positive().optional(),
  bcvRateDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  paymentBank: z.string().trim().min(2).max(120).optional(),
  paymentPhone: z.string().trim().min(5).max(40).optional(),
  paymentIdNumber: z.string().trim().min(4).max(40).optional(),
  registrationsOpen: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 },
    );
  }

  try {
    const updateData: Record<string, unknown> = {};
    if (parsed.data.bcvRate !== undefined) updateData.bcvRate = parsed.data.bcvRate;
    if (parsed.data.bcvRateDate !== undefined) {
      updateData.bcvRateDate = new Date(`${parsed.data.bcvRateDate}T12:00:00Z`);
    }
    if (parsed.data.paymentBank !== undefined) updateData.paymentBank = parsed.data.paymentBank;
    if (parsed.data.paymentPhone !== undefined) updateData.paymentPhone = parsed.data.paymentPhone;
    if (parsed.data.paymentIdNumber !== undefined) {
      updateData.paymentIdNumber = parsed.data.paymentIdNumber;
    }
    if (parsed.data.registrationsOpen !== undefined) {
      updateData.registrationsOpen = parsed.data.registrationsOpen;
    }

    const updated = await prisma.eventSettings.upsert({
      where: { id: 1 },
      update: updateData,
      create: {
        id: 1,
        bcvRate: parsed.data.bcvRate ?? 50,
        bcvRateDate: parsed.data.bcvRateDate
          ? new Date(`${parsed.data.bcvRateDate}T12:00:00Z`)
          : new Date(),
        paymentBank: parsed.data.paymentBank ?? EVENT_CONFIG.defaultPaymentInfo.bank,
        paymentPhone: parsed.data.paymentPhone ?? EVENT_CONFIG.defaultPaymentInfo.phone,
        paymentIdNumber:
          parsed.data.paymentIdNumber ?? EVENT_CONFIG.defaultPaymentInfo.idNumber,
        registrationsOpen: parsed.data.registrationsOpen ?? true,
      },
    });

    return NextResponse.json({
      ok: true,
      settings: {
        ...updated,
        bcvRate: Number(updated.bcvRate),
        bcvRateDate: updated.bcvRateDate.toISOString().slice(0, 10),
      },
    });
  } catch (error) {
    console.error("Error actualizando configuración:", error);
    return NextResponse.json(
      { error: "No se pudo guardar la configuración." },
      { status: 500 },
    );
  }
}
