import { NextResponse } from "next/server";
import { z } from "zod";
import { EVENT_CONFIG } from "@/config/event";
import { Prisma } from "@/generated/prisma/client";
import { getAdminSession } from "@/lib/auth";
import {
  calculateAgeAtEvent,
  generateRegistrationCode,
  normalizeDocumentId,
  resolveCategory,
} from "@/lib/domain";
import { findLowestFreeDorsal } from "@/lib/dorsal";
import { prisma } from "@/lib/prisma";
import { BLOOD_TYPES } from "@/lib/registration-schema";

const manualSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  documentId: z.string().trim().min(5).max(24).transform(normalizeDocumentId),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sex: z.enum(["FEMENINO", "MASCULINO"]),
  phone: z.string().trim().min(7).max(25),
  email: z.string().trim().email(),
  state: z.string().trim().min(2).max(60),
  municipality: z.string().trim().min(2).max(80),
  club: z.string().trim().max(80).optional().default(""),
  bloodType: z.enum(BLOOD_TYPES).default("No sé"),
  medicalNotes: z.string().trim().max(400).optional().default(""),
  emergencyName: z.string().trim().min(3).max(120),
  emergencyPhone: z.string().trim().min(7).max(25),
  guardianName: z.string().trim().max(120).optional().default(""),
  guardianDocument: z.string().trim().max(24).optional().default(""),
  guardianPhone: z.string().trim().max(25).optional().default(""),
  isCourtesy: z.boolean().optional().default(false),
  paymentRef: z.string().trim().max(60).optional().default(""),
  approveImmediately: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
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

  const parsed = manualSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Revisa los campos." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const ageAtEvent = calculateAgeAtEvent(d.birthDate);
  if (ageAtEvent < EVENT_CONFIG.minAge) {
    return NextResponse.json(
      { error: `La edad mínima al 31/01/2027 es de ${EVENT_CONFIG.minAge} años.` },
      { status: 400 },
    );
  }
  const category = resolveCategory(ageAtEvent, d.sex);

  try {
    const created = await prisma.$transaction(
      async (tx) => {
        const activeCount = await tx.registration.count({
          where: { status: { in: ["PENDING", "APPROVED"] } },
        });
        if (activeCount >= EVENT_CONFIG.maxCapacity) {
          throw new Error("CAPACITY_FULL");
        }

        const exists = await tx.registration.findUnique({
          where: { documentId: d.documentId },
          select: { id: true },
        });
        if (exists) {
          throw new Error("DUPLICATE_DOCUMENT");
        }

        const shouldApprove = d.approveImmediately || d.isCourtesy;
        let dorsal: number | null = null;
        if (shouldApprove) {
          dorsal = await findLowestFreeDorsal(tx);
          if (dorsal == null) {
            throw new Error("CAPACITY_FULL");
          }
        }

        const settings = await tx.eventSettings.findUnique({ where: { id: 1 } });
        const bcvRate = settings ? Number(settings.bcvRate) : 50;

        return tx.registration.create({
          data: {
            code: generateRegistrationCode(),
            fullName: d.fullName,
            documentId: d.documentId,
            birthDate: new Date(`${d.birthDate}T00:00:00Z`),
            ageAtEvent,
            sex: d.sex,
            category,
            phone: d.phone,
            email: d.email,
            state: d.state,
            municipality: d.municipality,
            club: d.club || null,
            bloodType: d.bloodType,
            medicalNotes: d.medicalNotes || null,
            emergencyName: d.emergencyName,
            emergencyPhone: d.emergencyPhone,
            guardianName: ageAtEvent < 18 ? d.guardianName || null : null,
            guardianDocument:
              ageAtEvent < 18 ? d.guardianDocument || null : null,
            guardianPhone: ageAtEvent < 18 ? d.guardianPhone || null : null,
            guardianAuthorized: ageAtEvent < 18,
            isCourtesy: d.isCourtesy,
            amountUsd: d.isCourtesy ? 0 : EVENT_CONFIG.entryFeeUsd,
            amountVes: d.isCourtesy
              ? null
              : Number((EVENT_CONFIG.entryFeeUsd * bcvRate).toFixed(2)),
            bcvRateUsed: d.isCourtesy ? null : bcvRate,
            paymentRef: d.paymentRef || (d.isCourtesy ? "CORTESIA" : "PRESENCIAL"),
            paymentDate: new Date(),
            acceptedTerms: true,
            status: shouldApprove ? "APPROVED" : "PENDING",
            dorsal,
            isManual: true,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    return NextResponse.json({ id: created.id, dorsal: created.dorsal }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "CAPACITY_FULL") {
        return NextResponse.json(
          { error: "Cupo máximo de 500 participantes alcanzado." },
          { status: 409 },
        );
      }
      if (error.message === "DUPLICATE_DOCUMENT") {
        return NextResponse.json(
          { error: "Ya existe un inscrito con esa cédula o pasaporte." },
          { status: 409 },
        );
      }
    }
    console.error("Error creando inscripción presencial:", error);
    return NextResponse.json(
      { error: "No se pudo registrar al participante." },
      { status: 500 },
    );
  }
}
