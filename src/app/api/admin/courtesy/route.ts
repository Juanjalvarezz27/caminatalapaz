import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .transform((v) => v.toUpperCase().replace(/\s+/g, "")),
  description: z.string().trim().max(120).optional().default(""),
  maxUses: z.number().int().min(1).max(100),
});

const toggleCodeSchema = z.object({
  id: z.string().min(1),
  active: z.boolean(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const codes = await prisma.courtesyCode.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ items: codes });
  } catch (error) {
    console.error("Error cargando códigos de cortesía:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar los códigos." },
      { status: 500 },
    );
  }
}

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

  const parsed = createCodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 },
    );
  }

  try {
    const created = await prisma.courtesyCode.create({
      data: {
        code: parsed.data.code,
        description: parsed.data.description || null,
        maxUses: parsed.data.maxUses,
      },
    });
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("Error creando código de cortesía:", error);
    return NextResponse.json(
      { error: "No se pudo crear el código (verifica que no esté repetido)." },
      { status: 409 },
    );
  }
}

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

  const parsed = toggleCodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  }

  try {
    const updated = await prisma.courtesyCode.update({
      where: { id: parsed.data.id },
      data: { active: parsed.data.active },
    });
    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("Error actualizando código de cortesía:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar el código." },
      { status: 500 },
    );
  }
}
