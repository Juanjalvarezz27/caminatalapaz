import { NextResponse } from "next/server";
import { z } from "zod";
import { EVENT_CONFIG } from "@/config/event";
import { Prisma } from "@/generated/prisma/client";
import { getAdminSession } from "@/lib/auth";
import {
  calculateAgeAtEvent,
  normalizeDocumentId,
  resolveCategory,
} from "@/lib/domain";
import { findLowestFreeDorsal } from "@/lib/dorsal";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  action: z.enum(["approve", "reject", "cancel", "update", "assign_dorsal"]),
  rejectionReason: z.string().trim().max(250).optional(),
  dorsal: z.number().int().min(1).max(EVENT_CONFIG.maxCapacity).optional(),
  fullName: z.string().trim().min(3).max(120).optional(),
  documentId: z.string().trim().min(5).max(24).optional(),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  sex: z.enum(["FEMENINO", "MASCULINO"]).optional(),
  phone: z.string().trim().min(7).max(25).optional(),
  email: z.string().trim().email().optional(),
  state: z.string().trim().min(2).max(60).optional(),
  municipality: z.string().trim().min(2).max(80).optional(),
  club: z.string().trim().max(80).nullable().optional(),
  bloodType: z.string().trim().max(20).optional(),
  medicalNotes: z.string().trim().max(400).nullable().optional(),
  emergencyName: z.string().trim().min(3).max(120).optional(),
  emergencyPhone: z.string().trim().min(7).max(25).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 },
    );
  }

  const payload = parsed.data;

  try {
    const updated = await prisma.$transaction(
      async (tx) => {
        const current = await tx.registration.findUnique({ where: { id } });
        if (!current) {
          throw new Error("NOT_FOUND");
        }

        if (payload.action === "approve") {
          let dorsal = current.dorsal;
          if (dorsal == null) {
            dorsal = await findLowestFreeDorsal(tx);
            if (dorsal == null) {
              throw new Error("NO_DORSALS_LEFT");
            }
          }
          return tx.registration.update({
            where: { id },
            data: {
              status: "APPROVED",
              rejectionReason: null,
              dorsal,
            },
          });
        }

        if (payload.action === "reject") {
          return tx.registration.update({
            where: { id },
            data: {
              status: "REJECTED",
              rejectionReason: payload.rejectionReason || "Comprobante rechazado",
              dorsal: null,
              deliveredAt: null,
              deliveredById: null,
            },
          });
        }

        if (payload.action === "cancel") {
          return tx.registration.update({
            where: { id },
            data: {
              status: "CANCELLED",
              dorsal: null,
              deliveredAt: null,
              deliveredById: null,
            },
          });
        }

        if (payload.action === "assign_dorsal") {
          if (payload.dorsal == null) {
            throw new Error("DORSAL_REQUIRED");
          }
          if (current.status !== "APPROVED") {
            throw new Error("MUST_BE_APPROVED");
          }
          const conflict = await tx.registration.findUnique({
            where: { dorsal: payload.dorsal },
            select: { id: true },
          });
          if (conflict && conflict.id !== id) {
            throw new Error("DORSAL_TAKEN");
          }
          return tx.registration.update({
            where: { id },
            data: { dorsal: payload.dorsal },
          });
        }

        // Edición de datos personales
        const nextBirthDate = payload.birthDate
          ? new Date(`${payload.birthDate}T00:00:00Z`)
          : current.birthDate;
        const nextSex = payload.sex ?? current.sex;
        const nextAge = calculateAgeAtEvent(nextBirthDate);
        if (nextAge < EVENT_CONFIG.minAge) {
          throw new Error("UNDERAGE");
        }
        const nextCategory = resolveCategory(nextAge, nextSex);

        return tx.registration.update({
          where: { id },
          data: {
            fullName: payload.fullName ?? current.fullName,
            documentId: payload.documentId
              ? normalizeDocumentId(payload.documentId)
              : current.documentId,
            birthDate: nextBirthDate,
            ageAtEvent: nextAge,
            sex: nextSex,
            category: nextCategory,
            phone: payload.phone ?? current.phone,
            email: payload.email ?? current.email,
            state: payload.state ?? current.state,
            municipality: payload.municipality ?? current.municipality,
            club: payload.club !== undefined ? payload.club : current.club,
            bloodType: payload.bloodType ?? current.bloodType,
            medicalNotes:
              payload.medicalNotes !== undefined
                ? payload.medicalNotes
                : current.medicalNotes,
            emergencyName: payload.emergencyName ?? current.emergencyName,
            emergencyPhone: payload.emergencyPhone ?? current.emergencyPhone,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    return NextResponse.json({ ok: true, dorsal: updated.dorsal, status: updated.status });
  } catch (error) {
    if (error instanceof Error) {
      const map: Record<string, { msg: string; status: number }> = {
        NOT_FOUND: { msg: "Inscripción no encontrada.", status: 404 },
        NO_DORSALS_LEFT: { msg: "No quedan dorsales disponibles (001–500).", status: 409 },
        DORSAL_REQUIRED: { msg: "Indica un número de dorsal entre 1 y 500.", status: 400 },
        MUST_BE_APPROVED: { msg: "Solo se puede asignar dorsal a inscripciones aprobadas.", status: 400 },
        DORSAL_TAKEN: { msg: "Ese número de dorsal ya está asignado a otro atleta.", status: 409 },
        UNDERAGE: { msg: `La edad mínima al 31/01/2027 es de ${EVENT_CONFIG.minAge} años.`, status: 400 },
      };
      const found = map[error.message];
      if (found) {
        return NextResponse.json({ error: found.msg }, { status: found.status });
      }
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Conflicto de unicidad (cédula o dorsal ya registrado)." },
        { status: 409 },
      );
    }
    console.error("Error actualizando inscripción:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar la inscripción." },
      { status: 500 },
    );
  }
}
