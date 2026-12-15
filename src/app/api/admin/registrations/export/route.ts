import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { formatDorsal } from "@/lib/domain";
import { prisma } from "@/lib/prisma";

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value == null ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const rows = await prisma.registration.findMany({
      orderBy: [{ dorsal: "asc" }, { createdAt: "asc" }],
      include: {
        deliveredBy: { select: { name: true } },
        courtesyCode: { select: { code: true } },
      },
    });

    const headers = [
      "Dorsal",
      "Código",
      "Nombre completo",
      "Cédula/Pasaporte",
      "Edad (31/01/2027)",
      "Sexo",
      "Categoría",
      "Teléfono",
      "Correo",
      "Estado",
      "Municipio",
      "Club",
      "Tipo de sangre",
      "Condición médica",
      "Contacto emergencia",
      "Teléfono emergencia",
      "Representante",
      "Cédula representante",
      "Teléfono representante",
      "Cortesía",
      "Referencia pago",
      "Fecha pago",
      "Monto Bs",
      "Estado inscripción",
      "Kit entregado",
      "Entregado por",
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
          r.isCourtesy ? r.courtesyCode?.code ?? "SÍ" : "NO",
          r.paymentRef ?? "",
          r.paymentDate ? r.paymentDate.toISOString().slice(0, 10) : "",
          r.amountVes != null ? Number(r.amountVes).toFixed(2) : "",
          r.status === "CANCELLED" || r.status === "REJECTED" ? "Anulado" : "Inscrito",
          r.deliveredAt ? r.deliveredAt.toISOString() : "NO",
          r.deliveredBy?.name ?? "",
        ]
          .map(escapeCsvCell)
          .join(","),
      ),
    ];

    // BOM UTF-8 para que Excel abra acentos y ñ correctamente.
    const csv = `\uFEFF${lines.join("\r\n")}`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="inscripciones-10k-trujillo.csv"',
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
