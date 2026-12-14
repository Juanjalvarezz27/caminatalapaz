import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createAdminSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .regex(/^[a-zA-Z0-9._-]+$/, "Solo letras, números, punto o guion."),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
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

  const parsed = createAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 },
    );
  }

  try {
    const passwordHash = await hashPassword(parsed.data.password);
    const created = await prisma.adminUser.create({
      data: {
        username: parsed.data.username.toLowerCase(),
        name: parsed.data.name,
        passwordHash,
      },
      select: {
        id: true,
        username: true,
        name: true,
        active: true,
        createdAt: true,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Error creando usuario del comité:", error);
    return NextResponse.json(
      { error: "Ese nombre de usuario ya existe." },
      { status: 409 },
    );
  }
}
