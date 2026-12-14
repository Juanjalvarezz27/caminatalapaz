import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const sponsorSchema = z.object({
  name: z.string().trim().min(2).max(120),
  tier: z.enum(["PREMIUM", "ORO", "PLATA", "BRONZE"]),
  logoUrl: z.string().url(),
  logoKey: z.string().trim().optional(),
  websiteUrl: z.string().trim().url().optional().or(z.literal("")),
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

  const parsed = sponsorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 },
    );
  }

  try {
    const sponsor = await prisma.sponsor.create({
      data: {
        name: parsed.data.name,
        tier: parsed.data.tier,
        logoUrl: parsed.data.logoUrl,
        logoKey: parsed.data.logoKey || null,
        websiteUrl: parsed.data.websiteUrl || null,
      },
    });
    return NextResponse.json(sponsor, { status: 201 });
  } catch (error) {
    console.error("Error guardando patrocinante:", error);
    return NextResponse.json(
      { error: "No se pudo guardar el patrocinante." },
      { status: 500 },
    );
  }
}
