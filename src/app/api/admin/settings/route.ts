import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const settingsSchema = z.object({
  bcvRate: z.number().positive(),
  bcvRateDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  paymentBank: z.string().trim().min(2).max(120),
  paymentPhone: z.string().trim().min(5).max(40),
  paymentIdNumber: z.string().trim().min(4).max(40),
  registrationsOpen: z.boolean(),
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
    const updated = await prisma.eventSettings.upsert({
      where: { id: 1 },
      update: {
        bcvRate: parsed.data.bcvRate,
        bcvRateDate: new Date(`${parsed.data.bcvRateDate}T12:00:00Z`),
        paymentBank: parsed.data.paymentBank,
        paymentPhone: parsed.data.paymentPhone,
        paymentIdNumber: parsed.data.paymentIdNumber,
        registrationsOpen: parsed.data.registrationsOpen,
      },
      create: {
        id: 1,
        bcvRate: parsed.data.bcvRate,
        bcvRateDate: new Date(`${parsed.data.bcvRateDate}T12:00:00Z`),
        paymentBank: parsed.data.paymentBank,
        paymentPhone: parsed.data.paymentPhone,
        paymentIdNumber: parsed.data.paymentIdNumber,
        registrationsOpen: parsed.data.registrationsOpen,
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
