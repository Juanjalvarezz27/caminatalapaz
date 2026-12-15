import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { findLowestFreeDorsal } from "@/lib/dorsal";
import { prisma } from "@/lib/prisma";

const deliverySchema = z.object({
  action: z.enum(["deliver", "revert"]),
});

export async function POST(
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

  const parsed = deliverySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Acción inválida." }, { status: 400 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const reg = await tx.registration.findUnique({
        where: { id },
        include: { deliveredBy: { select: { name: true, username: true } } },
      });
      if (!reg) {
        throw new Error("NOT_FOUND");
      }

      if (parsed.data.action === "deliver") {
        if (reg.status === "CANCELLED" || reg.status === "REJECTED") {
          throw new Error("NOT_APPROVED");
        }
        if (reg.deliveredAt) {
          return {
            alreadyDelivered: true,
            deliveredAt: reg.deliveredAt.toISOString(),
            deliveredByName: reg.deliveredBy?.name ?? "Comité",
          };
        }

        const assignedDorsal = reg.dorsal ?? (await findLowestFreeDorsal(tx));
        const now = new Date();
        await tx.registration.update({
          where: { id },
          data: {
            status: "APPROVED",
            dorsal: assignedDorsal,
            deliveredAt: now,
            deliveredById: session.sub,
          },
        });
        await tx.deliveryLog.create({
          data: {
            registrationId: id,
            action: "DELIVERED",
            adminUserId: session.sub,
          },
        });
        return {
          alreadyDelivered: false,
          deliveredAt: now.toISOString(),
          deliveredByName: session.name,
        };
      }

      // Deshacer entrega
      await tx.registration.update({
        where: { id },
        data: {
          deliveredAt: null,
          deliveredById: null,
        },
      });
      await tx.deliveryLog.create({
        data: {
          registrationId: id,
          action: "REVERTED",
          adminUserId: session.sub,
        },
      });
      return {
        alreadyDelivered: false,
        deliveredAt: null,
        deliveredByName: null,
      };
    });

    if (result.alreadyDelivered) {
      return NextResponse.json(
        {
          error: `Este kit ya fue entregado el ${new Date(
            result.deliveredAt!,
          ).toLocaleString("es-VE")} por ${result.deliveredByName}.`,
        },
        { status: 409 },
      );
    }

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "NOT_FOUND") {
        return NextResponse.json(
          { error: "Inscripción no encontrada." },
          { status: 404 },
        );
      }
      if (error.message === "NOT_APPROVED") {
        return NextResponse.json(
          {
            error:
              "Solo se puede entregar el kit cuando el pago está aprobado o es cortesía.",
          },
          { status: 400 },
        );
      }
      if (error.message === "NO_DORSAL") {
        return NextResponse.json(
          { error: "Este participante aún no tiene un dorsal asignado." },
          { status: 400 },
        );
      }
    }
    console.error("Error registrando entrega de kit:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar la entrega." },
      { status: 500 },
    );
  }
}
