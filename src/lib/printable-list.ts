import { EVENT_CONFIG } from "@/config/event";
import { formatDorsal } from "@/lib/domain";
import type { AdminRegistration } from "@/components/admin/types";

const CATEGORY_SHORT: Record<AdminRegistration["category"], string> = {
  LIBRE_MASCULINO: "Libre Masc.",
  LIBRE_FEMENINO: "Libre Fem.",
  ADULTOS_MAYORES: "Adultos Mayores (51+)",
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Genera y abre una planilla imprimible ordenada por dorsal con soporte correcto de colores en impresión.
export function openPrintableDorsalList(
  registrations: AdminRegistration[],
  subtitle = "Listado Oficial por Dorsal",
) {
  const active = registrations
    .filter(
      (r) =>
        r.dorsal != null &&
        r.status !== "CANCELLED" &&
        r.status !== "REJECTED",
    )
    .sort((a, b) => (a.dorsal ?? 999999) - (b.dorsal ?? 999999));

  const deliveredCount = active.filter((r) => Boolean(r.deliveredAt)).length;
  const pendingCount = active.length - deliveredCount;

  const printWindow = window.open("", "_blank", "width=960,height=760");
  if (!printWindow) return;

  const rowsHtml =
    active.length === 0
      ? `<tr><td colspan="5" class="empty">No hay atletas inscritos con dorsal asignado.</td></tr>`
      : active
          .map((r) => {
            const isDelivered = Boolean(r.deliveredAt);
            return `<tr>
              <td class="dorsal">${formatDorsal(r.dorsal)}</td>
              <td class="name">${escapeHtml(r.fullName)}</td>
              <td class="mono">${escapeHtml(r.documentId)}</td>
              <td>${escapeHtml(CATEGORY_SHORT[r.category])}</td>
              <td>
                <span class="badge ${isDelivered ? "badge-ok" : "badge-pending"}">
                  ${isDelivered ? "Entregado" : "Pendiente"}
                </span>
              </td>
            </tr>`;
          })
          .join("");

  const logoUrl = `${window.location.origin}/Logo.jpeg`;
  const generatedAt = new Date().toLocaleString("es-VE");

  printWindow.document.write(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(subtitle)} - ${escapeHtml(EVENT_CONFIG.shortName)}</title>
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body {
      margin: 0;
      font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
      color: #0b1636;
      background: #ffffff;
      font-size: 12px;
      line-height: 1.45;
    }
    .accent-bar {
      height: 4px;
      width: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #F26A1B 0%, #F5A623 50%, #1FB5D6 100%);
      margin-bottom: 14px;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid #d9e1ef;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand img {
      width: 48px;
      height: 48px;
      object-fit: contain;
      border-radius: 10px;
      border: 1px solid #d9e1ef;
      padding: 2px;
      background: #fff;
    }
    .eyebrow {
      margin: 0;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #F26A1B;
    }
    h1 {
      margin: 2px 0 0;
      font-size: 18px;
      font-weight: 800;
      color: #14235C;
      letter-spacing: -0.02em;
    }
    .meta {
      text-align: right;
      font-size: 11px;
      color: #4b5a7a;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin: 14px 0 16px;
    }
    .stat-card {
      border: 1px solid #d9e1ef;
      border-radius: 10px;
      padding: 8px 12px;
      background: #f8fafd;
    }
    .stat-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #5c6b8a;
    }
    .stat-value {
      margin-top: 2px;
      font-size: 16px;
      font-weight: 800;
      color: #14235C;
      font-variant-numeric: tabular-nums;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #d9e1ef;
      border-radius: 10px;
      overflow: hidden;
    }
    thead th {
      background: #14235C;
      color: #ffffff;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      text-align: left;
      padding: 9px 10px;
      border-bottom: 2px solid #0b153a;
    }
    tbody tr:nth-child(even) { background: #f8fafd; }
    tbody td {
      padding: 8px 10px;
      border-bottom: 1px solid #e5ebf5;
      vertical-align: middle;
    }
    td.dorsal {
      font-weight: 800;
      font-size: 13px;
      color: #14235C;
      font-variant-numeric: tabular-nums;
      width: 66px;
    }
    td.name { font-weight: 700; color: #0b1636; }
    td.mono { font-variant-numeric: tabular-nums; color: #364566; }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .badge-ok { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
    .badge-pending { background: #ffedd5; color: #9a3412; border: 1px solid #fed7aa; }
    .empty { text-align: center; padding: 24px; color: #64748b; font-weight: 600; }
    .footer {
      margin-top: 14px;
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      color: #64748b;
    }
  </style>
</head>
<body>
  <div class="accent-bar"></div>
  <div class="header">
    <div class="brand">
      <img src="${logoUrl}" alt="10K Trujillo" />
      <div>
        <p class="eyebrow">${escapeHtml(EVENT_CONFIG.name)}</p>
        <h1>${escapeHtml(subtitle)}</h1>
      </div>
    </div>
    <div class="meta">
      <div><strong>Fecha de emisión:</strong></div>
      <div>${escapeHtml(generatedAt)}</div>
    </div>
  </div>

  <div class="stats">
    <div class="stat-card">
      <div class="stat-label">Total inscritos</div>
      <div class="stat-value">${active.length}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Kits entregados</div>
      <div class="stat-value" style="color:#15803d">${deliveredCount}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Por entregar</div>
      <div class="stat-value" style="color:#c2410c">${pendingCount}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Dorsal</th>
        <th>Participante</th>
        <th>Cédula</th>
        <th>Categoría</th>
        <th>Estado</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div class="footer">
    <span>${escapeHtml(EVENT_CONFIG.organizer)} · ${escapeHtml(EVENT_CONFIG.location)}</span>
    <span>Planilla de respaldo comité organizador</span>
  </div>

  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 200);
    };
  </script>
</body>
</html>`);
  printWindow.document.close();
}
