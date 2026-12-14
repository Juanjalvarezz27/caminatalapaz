"use client";

import { useMemo, useState } from "react";
import { formatDorsal, normalizeDocumentId } from "@/lib/domain";
import { CATEGORY_SHORT, type AdminRegistration } from "./types";

export function DeliveryTab({
  registrations,
  onRefresh,
}: {
  registrations: AdminRegistration[];
  onRefresh: () => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const matches = useMemo(() => {
    const raw = search.trim();
    if (!raw) return [];
    const normalizedDoc = normalizeDocumentId(raw);
    const digitsOnly = raw.replace(/\D/g, "");

    return registrations
      .filter((r) => {
        const dorsalText = r.dorsal != null ? formatDorsal(r.dorsal) : "";
        return (
          r.documentId.includes(normalizedDoc) ||
          (digitsOnly && dorsalText === digitsOnly.padStart(3, "0")) ||
          (digitsOnly && r.dorsal === Number(digitsOnly)) ||
          r.fullName.toLowerCase().includes(raw.toLowerCase())
        );
      })
      .slice(0, 6);
  }, [registrations, search]);

  async function handleDelivery(id: string, action: "deliver" | "revert") {
    if (
      action === "revert" &&
      !confirm("¿Seguro deseas deshacer la entrega de este kit?")
    ) {
      return;
    }
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/registrations/${id}/delivery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(json.error ?? "No se pudo actualizar la entrega.");
        return;
      }
      await onRefresh();
    } catch {
      setFeedback("Error de conexión al actualizar la entrega.");
    } finally {
      setBusyId(null);
    }
  }

  function handlePrintBackup() {
    const approved = registrations
      .filter((r) => r.dorsal != null && r.status === "APPROVED")
      .sort((a, b) => (a.dorsal ?? 999) - (b.dorsal ?? 999));

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;

    const rowsHtml = approved
      .map(
        (r) => `<tr>
          <td style="padding:6px 8px;border:1px solid #ccc;font-weight:bold;">${formatDorsal(r.dorsal)}</td>
          <td style="padding:6px 8px;border:1px solid #ccc;">${r.fullName}</td>
          <td style="padding:6px 8px;border:1px solid #ccc;">${r.documentId}</td>
          <td style="padding:6px 8px;border:1px solid #ccc;">${CATEGORY_SHORT[r.category]}</td>
          <td style="padding:6px 8px;border:1px solid #ccc;">${r.deliveredAt ? "ENTREGADO" : "☐ Pendiente"}</td>
        </tr>`,
      )
      .join("");

    printWindow.document.write(`
      <!doctype html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <title>Respaldo Entrega de Kits - 10K Trujillo</title>
        <style>body{font-family:sans-serif;padding:20px;color:#14235C}table{width:100%;border-collapse:collapse;font-size:12px}</style>
      </head>
      <body>
        <h2>Carrera 10K Trujillo — Respaldo de Entrega de Kits</h2>
        <p>Generado: ${new Date().toLocaleString("es-VE")} · Total aprobados con dorsal: ${approved.length}</p>
        <table>
          <thead>
            <tr style="background:#14235C;color:#fff">
              <th style="padding:8px;text-align:left">Dorsal</th>
              <th style="padding:8px;text-align:left">Participante</th>
              <th style="padding:8px;text-align:left">Cédula</th>
              <th style="padding:8px;text-align:left">Categoría</th>
              <th style="padding:8px;text-align:left">Firma / Estado</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-[#14235C]/8 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-[#14235C]">
              Entrega rápida de kits
            </h2>
            <p className="text-xs text-[#14235C]/65">
              Sincronización automática cada 4 segundos entre todos los
              teléfonos del comité.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePrintBackup}
            className="rounded-full bg-[#14235C]/10 px-4 py-2 text-xs font-bold text-[#14235C] hover:bg-[#14235C] hover:text-white"
          >
            Lista imprimible (offline)
          </button>
        </div>

        <input
          type="search"
          inputMode="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por cédula o dorsal (ej. 042 o V12345678)..."
          className="mt-4 w-full rounded-2xl border-2 border-[#14235C]/20 bg-[#F5F5F7] px-4 py-4 text-base font-bold text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
        />

        {feedback && (
          <div className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            {feedback}
          </div>
        )}
      </div>

      {search.trim() && matches.length === 0 && (
        <div className="rounded-[24px] bg-white p-6 text-center text-sm font-semibold text-[#14235C]/65">
          No se encontró ningún participante con &ldquo;{search}&rdquo;.
        </div>
      )}

      <div className="space-y-4">
        {matches.map((r) => {
          const canDeliver =
            (r.status === "APPROVED" || r.isCourtesy) && r.dorsal != null;
          const isDelivered = Boolean(r.deliveredAt);

          return (
            <div
              key={r.id}
              className="rounded-[28px] bg-white p-6 shadow-md ring-1 ring-[#14235C]/10"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#14235C]/60">
                    {CATEGORY_SHORT[r.category]} · {r.documentId}
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-[#14235C]">
                    {r.fullName}
                  </h3>
                </div>

                <div className="rounded-2xl bg-[#14235C] px-4 py-2.5 text-center text-white">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#1FB5D6]">
                    Dorsal
                  </p>
                  <p className="text-3xl font-extrabold tabular-nums">
                    {formatDorsal(r.dorsal)}
                  </p>
                </div>
              </div>

              {isDelivered ? (
                <div className="mt-5 space-y-3">
                  <div className="rounded-2xl bg-amber-50 p-4 text-xs font-semibold text-amber-900 ring-1 ring-amber-300">
                    ⚠ Ya fue entregado el{" "}
                    <strong>
                      {new Date(r.deliveredAt!).toLocaleString("es-VE")}
                    </strong>{" "}
                    por{" "}
                    <strong>
                      {r.deliveredBy?.name ?? "Usuario del comité"}
                    </strong>
                    .
                  </div>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => handleDelivery(r.id, "revert")}
                    className="w-full rounded-full border border-red-300 bg-white py-3 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-60"
                  >
                    {busyId === r.id ? "Procesando..." : "Deshacer entrega"}
                  </button>
                </div>
              ) : (
                <div className="mt-5">
                  {!canDeliver && (
                    <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                      No habilitado: el pago aún no está aprobado o no tiene
                      dorsal asignado.
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={!canDeliver || busyId === r.id}
                    onClick={() => handleDelivery(r.id, "deliver")}
                    className="w-full rounded-full bg-emerald-600 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-600/25 transition-transform hover:bg-emerald-700 active:scale-95 disabled:bg-slate-300 disabled:shadow-none"
                  >
                    {busyId === r.id
                      ? "Guardando entrega..."
                      : "Marcar como entregado"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
