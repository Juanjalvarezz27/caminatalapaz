import { NextResponse } from "next/server";
import { z } from "zod";
import { setAdminSessionCookie, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const loginSchema = z.object({
  username: z.string().trim().min(2),
  password: z.string().min(4),
});

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Demasiados intentos de acceso. Espera unos minutos." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Ingresa usuario y contraseña." },
      { status: 400 },
    );
  }

  try {
    const user = await prisma.adminUser.findUnique({
      where: { username: parsed.data.username },
    });

    if (!user || !user.active) {
      return NextResponse.json(
        { error: "Credenciales inválidas." },
        { status: 401 },
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Credenciales inválidas." },
        { status: 401 },
      );
    }

    await setAdminSessionCookie({
      sub: user.id,
      username: user.username,
      name: user.name,
    });

    return NextResponse.json({
      ok: true,
      user: { id: user.id, username: user.username, name: user.name },
    });
  } catch (error) {
    console.error("Error en login del comité:", error);
    return NextResponse.json(
      { error: "Error conectando con la base de datos." },
      { status: 503 },
    );
  }
}
