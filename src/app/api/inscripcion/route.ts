import { NextResponse } from "next/server";
import { EVENT_CONFIG } from "@/config/event";
import { Prisma } from "@/generated/prisma/client";
import {
  calculateAgeAtEvent,
  formatDorsal,
  generateRegistrationCode,
  resolveCategory,
} from "@/lib/domain";
import { getLiveBcvRate } from "@/lib/bcv";
import { findLowestFreeDorsal } from "@/lib/dorsal";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { registrationPayloadSchema } from "@/lib/registration-schema";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`register:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Demasiados intentos desde esta conexión. Intenta nuevamente en ${limit.retryAfterSeconds} segundos.`,
      },
      { status: 429 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Formato de solicitud inválido." },
      { status: 400 },
    );
  }

  const parsed = registrationPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Revisa los datos ingresados.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const ageAtEvent = calculateAgeAtEvent(data.birthDate);
  const category = resolveCategory(ageAtEvent, data.sex);
  const liveBcv = await getLiveBcvRate();

  try {
    const created = await prisma.$transaction(
      async (tx) => {
        const settings = await tx.eventSettings.findUnique({
          where: { id: 1 },
        });
        if (settings && !settings.registrationsOpen) {
          throw new Error("REGISTRATIONS_CLOSED");
        }

        const existingDoc = await tx.registration.findUnique({
          where: { documentId: data.documentId },
          select: { id: true },
        });
        if (existingDoc) {
          throw new Error("DUPLICATE_DOCUMENT");
        }

        let isCourtesy = false;
        let courtesyCodeId: string | null = null;
        const status = "APPROVED" as const;

        if (data.courtesyCode) {
          const courtesy = await tx.courtesyCode.findUnique({
            where: { code: data.courtesyCode },
          });
          if (
            !courtesy ||
            !courtesy.active ||
            courtesy.usedCount >= courtesy.maxUses
          ) {
            throw new Error("INVALID_COURTESY");
          }

          await tx.courtesyCode.update({
            where: { id: courtesy.id },
            data: { usedCount: { increment: 1 } },
          });

          isCourtesy = true;
          courtesyCodeId = courtesy.id;
        } else {
          const duplicateRef = await tx.registration.findFirst({
            where: {
              paymentRef: data.paymentRef.trim(),
              status: { not: "CANCELLED" },
            },
            select: { id: true },
          });
          if (duplicateRef) {
            throw new Error("DUPLICATE_PAYMENT_REF");
          }
        }

        const dorsal = await findLowestFreeDorsal(tx);

        const bcvRate =
          liveBcv.source !== "DATABASE"
            ? liveBcv.rate
            : settings
              ? Number(settings.bcvRate)
              : liveBcv.rate;
        const amountVes = isCourtesy
          ? null
          : Number((EVENT_CONFIG.entryFeeUsd * bcvRate).toFixed(2));

        let code = generateRegistrationCode();
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const exists = await tx.registration.findUnique({
            where: { code },
            select: { id: true },
          });
          if (!exists) break;
          code = generateRegistrationCode();
        }

        return tx.registration.create({
          data: {
            code,
            fullName: data.fullName,
            documentId: data.documentId,
            birthDate: new Date(`${data.birthDate}T00:00:00Z`),
            ageAtEvent,
            sex: data.sex,
            category,
            phone: data.phone,
            email: data.email,
            state: data.state,
            municipality: data.municipality,
            club: data.club || null,
            bloodType: data.bloodType,
            medicalNotes: data.medicalNotes || null,
            emergencyName: data.emergencyName,
            emergencyPhone: data.emergencyPhone,
            guardianName: ageAtEvent < 18 ? data.guardianName : null,
            guardianDocument: ageAtEvent < 18 ? data.guardianDocument : null,
            guardianPhone: ageAtEvent < 18 ? data.guardianPhone : null,
            guardianAuthorized: ageAtEvent < 18 ? data.guardianAuthorized : false,
            isCourtesy,
            courtesyCodeId,
            amountUsd: isCourtesy ? 0 : EVENT_CONFIG.entryFeeUsd,
            amountVes,
            bcvRateUsed: isCourtesy ? null : bcvRate,
            paymentRef: isCourtesy ? null : data.paymentRef.trim(),
            paymentDate:
              isCourtesy || !data.paymentDate
                ? null
                : new Date(`${data.paymentDate}T00:00:00Z`),
            receiptUrl: isCourtesy ? null : data.receiptUrl || null,
            receiptKey: isCourtesy ? null : data.receiptKey || null,
            receiptMime: isCourtesy ? null : data.receiptMime || null,
            acceptedTerms: true,
            status,
            dorsal,
          },
          select: {
            code: true,
            status: true,
            category: true,
            dorsal: true,
            isCourtesy: true,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    return NextResponse.json(
      {
        code: created.code,
        status: created.status,
        category: created.category,
        dorsal: created.dorsal != null ? formatDorsal(created.dorsal) : null,
        isCourtesy: created.isCourtesy,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "REGISTRATIONS_CLOSED") {
        return NextResponse.json(
          { error: "Las inscripciones se encuentran cerradas en este momento." },
          { status: 403 },
        );
      }
      if (error.message === "DUPLICATE_DOCUMENT") {
        return NextResponse.json(
          {
            error:
              "Ya existe una inscripción registrada con esta cédula o pasaporte.",
          },
          { status: 409 },
        );
      }
      if (error.message === "DUPLICATE_PAYMENT_REF") {
        return NextResponse.json(
          {
            error:
              "Ese número de referencia de Pago Móvil ya fue registrado por otro participante.",
          },
          { status: 409 },
        );
      }
      if (error.message === "INVALID_COURTESY") {
        return NextResponse.json(
          { error: "El código de cortesía no es válido o ya se agotó." },
          { status: 400 },
        );
      }
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Ya existe un registro con esta cédula o pasaporte." },
        { status: 409 },
      );
    }

    console.error("Error procesando inscripción:", error);
    return NextResponse.json(
      {
        error:
          "Ocurrió un error al guardar tu inscripción. Intenta nuevamente en unos segundos.",
      },
      { status: 500 },
    );
  }
}
