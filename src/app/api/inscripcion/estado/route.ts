import { NextResponse } from "next/server";
import { formatDorsal } from "@/lib/domain";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { statusLookupSchema } from "@/lib/registration-schema";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`status:${ip}`, 20, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Demasiadas consultas. Espera unos minutos." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = statusLookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 },
    );
  }

  try {
    const registration = await prisma.registration.findFirst({
      where: {
        documentId: parsed.data.documentId,
        code: parsed.data.code,
      },
      select: {
        code: true,
        fullName: true,
        category: true,
        status: true,
        dorsal: true,
        isCourtesy: true,
        deliveredAt: true,
        rejectionReason: true,
      },
    });

    if (!registration) {
      return NextResponse.json(
        {
          error:
            "No encontramos una inscripción que coincida con esa cédula y código.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      code: registration.code,
      fullName: registration.fullName,
      category: registration.category,
      status: registration.status,
      dorsal:
        registration.dorsal != null ? formatDorsal(registration.dorsal) : null,
      isCourtesy: registration.isCourtesy,
      deliveredAt: registration.deliveredAt
        ? registration.deliveredAt.toISOString()
        : null,
      rejectionReason:
        registration.status === "REJECTED"
          ? registration.rejectionReason
          : null,
    });
  } catch (error) {
    console.error("Error consultando estado de inscripción:", error);
    return NextResponse.json(
      { error: "No se pudo consultar el estado en este momento." },
      { status: 503 },
    );
  }
}
