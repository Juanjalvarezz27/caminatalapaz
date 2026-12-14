"use client";

import { useState } from "react";

interface StatusResult {
  code: string;
  fullName: string;
  category: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  dorsal: string | null;
  isCourtesy: boolean;
  deliveredAt: string | null;
  rejectionReason: string | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  LIBRE_FEMENINO: "Libre Femenino",
  LIBRE_MASCULINO: "Libre Masculino",
  ADULTOS_MAYORES: "Adultos Mayores (51+)",
};

const STATUS_BADGES: Record<
  StatusResult["status"],
  { label: string; className: string }
> = {
  PENDING: {
    label: "Pago por verificar",
    className: "bg-[#F5A623]/20 text-[#9a6204]",
  },
  APPROVED: {
    label: "Inscripción aprobada",
    className: "bg-emerald-100 text-emerald-800",
  },
  REJECTED: {
    label: "Pago rechazado",
    className: "bg-red-100 text-red-700",
  },
  CANCELLED: {
    label: "Inscripción anulada",
    className: "bg-slate-200 text-slate-700",
  },
};

export function StatusLookup({
  initialDocumentId = "",
  initialCode = "",
}: {
  initialDocumentId?: string;
  initialCode?: string;
}) {
  const [documentId, setDocumentId] = useState(initialDocumentId);
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<StatusResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const response = await fetch("/api/inscripcion/estado", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId, code }),
      });
      const json = (await response.json()) as StatusResult & { error?: string };

      if (!response.ok) {
        setError(json.error ?? "No se pudo consultar tu inscripción.");
        return;
      }

      setResult(json);
    } catch {
      setError("Error de conexión. Verifica tu internet e intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8 sm:p-8">
      <h2 className="text-xl font-extrabold text-[#14235C] sm:text-2xl">
        Consultar estado de inscripción
      </h2>
      <p className="mt-1.5 text-sm text-[#14235C]/70">
        Ingresa tu cédula o pasaporte y el código recibido al inscribirte.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
            Cédula o pasaporte
          </label>
          <input
            type="text"
            required
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
            placeholder="Ej. V12345678"
            className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none transition focus:border-[#1FB5D6] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
            Código de inscripción
          </label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Ej. 10K-A1B2C3D4"
            className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-semibold uppercase tracking-wider text-[#14235C] outline-none transition focus:border-[#1FB5D6] focus:bg-white"
          />
        </div>

        {error && (
          <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#14235C] py-3.5 text-sm font-bold text-white transition-transform hover:bg-[#1e337f] active:scale-95 disabled:opacity-60"
        >
          {loading ? "Consultando..." : "Ver mi estado"}
        </button>
      </form>

      {result && (
        <div className="mt-6 rounded-[24px] bg-[#F5F5F7] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#14235C]/60">
              {result.code}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_BADGES[result.status].className}`}
            >
              {STATUS_BADGES[result.status].label}
            </span>
          </div>

          <p className="mt-3 text-lg font-extrabold text-[#14235C]">
            {result.fullName}
          </p>
          <p className="text-sm font-medium text-[#14235C]/75">
            Categoría: {CATEGORY_LABELS[result.category] ?? result.category}
          </p>

          {result.dorsal && (
            <div className="mt-4 rounded-2xl bg-[#14235C] px-5 py-4 text-center text-white">
              <p className="text-xs font-bold uppercase tracking-widest text-[#1FB5D6]">
                Dorsal asignado
              </p>
              <p className="mt-1 text-4xl font-extrabold tabular-nums tracking-widest">
                {result.dorsal}
              </p>
            </div>
          )}

          {result.deliveredAt && (
            <p className="mt-3 text-xs font-semibold text-emerald-700">
              Kit entregado el{" "}
              {new Date(result.deliveredAt).toLocaleString("es-VE")}
            </p>
          )}

          {result.rejectionReason && (
            <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">
              Motivo: {result.rejectionReason}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
