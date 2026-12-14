import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const bodySchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .transform((v) => v.toUpperCase()),
});

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`courtesy:${ip}`, 15, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Demasiados intentos. Espera unos minutos." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Ingresa un código de cortesía válido." },
      { status: 400 },
    );
  }

  try {
    const found = await prisma.courtesyCode.findUnique({
      where: { code: parsed.data.code },
      select: { code: true, active: true, maxUses: true, usedCount: true },
    });

    if (!found || !found.active || found.usedCount >= found.maxUses) {
      return NextResponse.json(
        { valid: false, error: "Código de cortesía inválido o agotado." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      valid: true,
      code: found.code,
      remainingUses: found.maxUses - found.usedCount,
    });
  } catch (error) {
    console.error("Error validando código de cortesía:", error);
    return NextResponse.json(
      { error: "No se pudo validar el código en este momento." },
      { status: 503 },
    );
  }
}
