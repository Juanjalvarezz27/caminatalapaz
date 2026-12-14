"use client";

import { useMemo, useState } from "react";
import { formatDorsal, normalizeDocumentId } from "@/lib/domain";
import { CATEGORY_LABEL, STATUS_LABEL, type AdminRegistration } from "./types";

export function AdminDeliveryTab({
  registrations,
  syncedAt,
  onRefresh,
}: {
  registrations: AdminRegistration[];
  syncedAt: string;
  onRefresh: () => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [printMode, setPrintMode] = useState(false);

  const matches = useMemo(() => {
    const clean = query.trim();
    if (!clean) return [];
    const normDoc = normalizeDocumentId(clean);
    const asNumber = /^\d+$/.test(clean) ? Number(clean) : null;

    return registrations
      .filter((r) => {
        if (asNumber != null && r.dorsal === asNumber) return true;
        if (r.documentId.includes(normDoc)) return true;
        if (r.fullName.toLowerCase().includes(clean.toLowerCase())) return true;
        return false;
      })
      .slice(0, 12);
  }, [query, registrations]);

  const printableList = useMemo(
    () =>
      registrations
        .filter((r) => r.dorsal != null && r.status === "APPROVED")
        .sort((a, b) => (a.dorsal ?? 999) - (b.dorsal ?? 999)),
    [registrations],
  );

  async function handleDeliveryAction(
    reg: AdminRegistration,
    action: "deliver" | "revert",
  ) {
    if (
      action === "revert" &&
      !window.confirm(
        `¿Seguro que deseas deshacer la entrega del dorsal ${formatDorsal(reg.dorsal)} (${reg.fullName})?`,
      )
    ) {
      return;
    }

    setBusyId(reg.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/registrations/${reg.id}/delivery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage({
          type: "error",
          text: json.error ?? "No se pudo actualizar la entrega.",
        });
        await onRefresh();
        return;
      }
      setMessage({
        type: "ok",
        text:
          action === "deliver"
            ? `Dorsal ${formatDorsal(reg.dorsal)} marcado como entregado.`
            : `Entrega del dorsal ${formatDorsal(reg.dorsal)} revertida.`,
      });
      await onRefresh();
    } catch {
      setMessage({ type: "error", text: "Error de conexión." });
    } finally {
      setBusyId(null);
    }
  }

  if (printMode) {
    return (
      <div className="rounded-[24px] bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <h2 className="text-lg font-extrabold text-[#14235C]">
            Respaldo imprimible por dorsal ({printableList.length})
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-full bg-[#14235C] px-5 py-2 text-xs font-bold text-white"
            >
              Imprimir / Guardar PDF
            </button>
            <button
              type="button"
              onClick={() => setPrintMode(false)}
              className="rounded-full bg-[#F5F5F7] px-4 py-2 text-xs font-bold text-[#14235C]"
            >
              Volver
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#14235C]">
                <th className="py-2 pr-3 font-extrabold">Dorsal</th>
                <th className="py-2 pr-3 font-extrabold">Nombre completo</th>
                <th className="py-2 pr-3 font-extrabold">Cédula</th>
                <th className="py-2 pr-3 font-extrabold">Categoría</th>
                <th className="py-2 font-extrabold">Firma / Entregado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {printableList.map((r) => (
                <tr key={r.id}>
                  <td className="py-2 pr-3 font-extrabold tabular-nums">
                    {formatDorsal(r.dorsal)}
                  </td>
                  <td className="py-2 pr-3 font-semibold">{r.fullName}</td>
                  <td className="py-2 pr-3">{r.documentId}</td>
                  <td className="py-2 pr-3">{CATEGORY_LABEL[r.category]}</td>
                  <td className="py-2">
                    {r.deliveredAt ? "✓ ENTREGADO" : "__________________"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="rounded-[26px] bg-white p-5 shadow-sm ring-1 ring-[#14235C]/8 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-[#14235C]">
              Entrega rápida de kits
            </h2>
            <p className="text-xs text-[#14235C]/65">
              Sincronizado en tiempo real (última actualización:{" "}
              {new Date(syncedAt).toLocaleTimeString("es-VE")})
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPrintMode(true)}
            className="rounded-full bg-[#14235C]/8 px-4 py-2 text-xs font-bold text-[#14235C] hover:bg-[#14235C]/15"
          >
            Lista imprimible (offline)
          </button>
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por dorsal (ej. 042), cédula o nombre..."
          className="mt-4 w-full rounded-2xl border-2 border-[#1FB5D6]/40 bg-[#F5F5F7] px-4 py-3.5 text-base font-bold text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
        />

        {message && (
          <div
            className={`mt-4 rounded-2xl px-4 py-3 text-sm font-bold ${
              message.type === "ok"
                ? "bg-emerald-50 text-emerald-800"
                : "bg-red-50 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}
      </div>

      {query.trim() && matches.length === 0 && (
        <div className="rounded-[24px] bg-white p-6 text-center text-sm font-semibold text-[#14235C]/65">
          No se encontró ningún inscrito con &ldquo;{query}&rdquo;.
        </div>
      )}

      {matches.map((reg) => {
        const canDeliver =
          (reg.status === "APPROVED" || reg.isCourtesy) && reg.dorsal != null;

        return (
          <div
            key={reg.id}
            className="rounded-[28px] bg-white p-6 shadow-md ring-1 ring-[#14235C]/10"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#14235C]/60">
                  {CATEGORY_LABEL[reg.category]} · {reg.documentId}
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-[#14235C]">
                  {reg.fullName}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#14235C]/70">
                  Pago:{" "}
                  <span
                    className={
                      reg.status === "APPROVED"
                        ? "text-emerald-700"
                        : "text-red-600"
                    }
                  >
                    {reg.isCourtesy ? "Cortesía" : STATUS_LABEL[reg.status]}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl bg-[#14235C] px-4 py-3 text-center text-white">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#1FB5D6]">
                  Dorsal
                </p>
                <p className="text-3xl font-extrabold tabular-nums">
                  {formatDorsal(reg.dorsal)}
                </p>
              </div>
            </div>

            {reg.deliveredAt ? (
              <div className="mt-5 space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-4">
                <p className="text-sm font-extrabold text-amber-900">
                  ⚠️ Kit ya entregado
                </p>
                <p className="text-xs font-semibold text-amber-800">
                  Entregado el{" "}
                  {new Date(reg.deliveredAt).toLocaleString("es-VE")} por{" "}
                  <strong>{reg.deliveredBy?.name ?? "Comité"}</strong>.
                </p>
                <button
                  type="button"
                  disabled={busyId === reg.id}
                  onClick={() => handleDeliveryAction(reg, "revert")}
                  className="w-full rounded-full border border-red-300 bg-white py-2.5 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-60"
                >
                  {busyId === reg.id ? "Procesando..." : "Deshacer entrega"}
                </button>
              </div>
            ) : (
              <div className="mt-5">
                {!canDeliver && (
                  <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                    No habilitado para entrega: el pago debe estar aprobado y
                    tener dorsal asignado.
                  </p>
                )}
                <button
                  type="button"
                  disabled={!canDeliver || busyId === reg.id}
                  onClick={() => handleDeliveryAction(reg, "deliver")}
                  className="w-full rounded-full bg-emerald-600 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-600/25 transition-transform hover:bg-emerald-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                >
                  {busyId === reg.id
                    ? "Registrando..."
                    : "Marcar como entregado"}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
