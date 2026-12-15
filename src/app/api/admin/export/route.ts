import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { formatDorsal } from "@/lib/domain";
import { prisma } from "@/lib/prisma";

function escapeCsvCell(value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const rows = await prisma.registration.findMany({
      orderBy: [{ dorsal: "asc" }, { createdAt: "asc" }],
      include: { deliveredBy: { select: { name: true } } },
    });

    const headers = [
      "Dorsal",
      "Código",
      "Nombre completo",
      "Cédula/Pasaporte",
      "Edad al evento",
      "Sexo",
      "Categoría",
      "Teléfono",
      "Correo",
      "Estado",
      "Municipio",
      "Club",
      "Tipo de sangre",
      "Notas médicas",
      "Contacto emergencia",
      "Teléfono emergencia",
      "Representante",
      "Cédula representante",
      "Teléfono representante",
      "Cortesía",
      "Estado inscripción",
      "Ref. pago",
      "Fecha pago",
      "Monto USD",
      "Monto Bs",
      "Kit entregado",
      "Entregado por",
      "Fecha entrega",
    ];

    const lines = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((r) =>
        [
          r.dorsal != null ? formatDorsal(r.dorsal) : "",
          r.code,
          r.fullName,
          r.documentId,
          r.ageAtEvent,
          r.sex,
          r.category,
          r.phone,
          r.email,
          r.state,
          r.municipality,
          r.club ?? "",
          r.bloodType,
          r.medicalNotes ?? "",
          r.emergencyName,
          r.emergencyPhone,
          r.guardianName ?? "",
          r.guardianDocument ?? "",
          r.guardianPhone ?? "",
          r.isCourtesy ? "Sí" : "No",
          r.status === "CANCELLED" || r.status === "REJECTED" ? "Anulado" : "Inscrito",
          r.paymentRef ?? "",
          r.paymentDate ? r.paymentDate.toISOString().slice(0, 10) : "",
          Number(r.amountUsd).toFixed(2),
          r.amountVes != null ? Number(r.amountVes).toFixed(2) : "",
          r.deliveredAt ? "Sí" : "No",
          r.deliveredBy?.name ?? "",
          r.deliveredAt ? r.deliveredAt.toISOString() : "",
        ]
          .map(escapeCsvCell)
          .join(","),
      ),
    ];

    // BOM UTF-8 para que Excel abra acentos y eñes correctamente.
    const csv = `\uFEFF${lines.join("\r\n")}`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="inscritos-10k-trujillo.csv"',
      },
    });
  } catch (error) {
    console.error("Error exportando CSV:", error);
    return NextResponse.json(
      { error: "No se pudo generar el archivo CSV." },
      { status: 500 },
    );
  }
}
