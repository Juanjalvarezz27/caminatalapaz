"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  PackageCheck,
  Printer,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { formatDorsal, normalizeDocumentId } from "@/lib/domain";
import { openPrintableDorsalList } from "@/lib/printable-list";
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

  const { activeList, deliveredCount, pendingQueue, recentDeliveries } =
    useMemo(() => {
      const active = registrations.filter(
        (r) => r.status !== "CANCELLED" && r.status !== "REJECTED",
      );
      const delivered = active
        .filter((r) => Boolean(r.deliveredAt))
        .sort((a, b) =>
          (b.deliveredAt ?? "").localeCompare(a.deliveredAt ?? ""),
        );
      const pending = active
        .filter((r) => !r.deliveredAt)
        .sort(
          (a, b) =>
            (a.dorsal ?? Number.MAX_SAFE_INTEGER) -
            (b.dorsal ?? Number.MAX_SAFE_INTEGER),
        );

      return {
        activeList: active,
        deliveredCount: delivered.length,
        pendingQueue: pending.slice(0, 6),
        recentDeliveries: delivered.slice(0, 6),
      };
    }, [registrations]);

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
      .slice(0, 8);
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
    openPrintableDorsalList(registrations, "Respaldo de Entrega de Kits");
  }

  const totalActive = activeList.length;
  const pendingCount = totalActive - deliveredCount;
  const deliveryPct =
    totalActive > 0 ? Math.min(100, Math.round((deliveredCount / totalActive) * 100)) : 0;

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
      {/* Columna izquierda: Estación de búsqueda y despacho */}
      <div className="space-y-5 lg:col-span-7">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b153a] via-[#14235C] to-[#1a2f75] text-white shadow-lg shadow-[#14235C]/15">
          <div className="h-[3px] w-full bg-gradient-to-r from-[#F26A1B] via-[#F5A623] to-[#1FB5D6]" />
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1FB5D6]">
                  Punto de control
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-white">
                  Entrega rápida de kits
                </h2>
                <p className="mt-0.5 text-xs text-white/70">
                  Sincronización automática cada 4 segundos entre los teléfonos
                  del comité.
                </p>
              </div>
              <button
                type="button"
                onClick={handlePrintBackup}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white hover:text-[#14235C]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Lista imprimible (offline)
              </button>
            </div>

            <div className="relative mt-5">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#14235C]/50"
                aria-hidden="true"
              />
              <input
                type="search"
                inputMode="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por dorsal, cédula o nombre (ej. 042 o 30305151)..."
                className="w-full rounded-2xl border-2 border-white/15 bg-white py-4 pl-12 pr-11 text-sm font-bold text-[#14235C] outline-none transition placeholder:font-medium placeholder:text-[#14235C]/45 focus:border-[#1FB5D6] sm:text-base"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#14235C]/50 hover:bg-[#14235C]/10 hover:text-[#14235C]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-semibold text-white/80">
                <span>
                  Avance de entrega:{" "}
                  <strong className="text-white tabular-nums">
                    {deliveredCount} de {totalActive}
                  </strong>
                </span>
                <span className="font-extrabold tabular-nums text-[#1FB5D6]">
                  {deliveryPct}%
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#F26A1B] via-[#F5A623] to-[#1FB5D6] transition-all duration-500"
                  style={{ width: `${deliveryPct}%` }}
                />
              </div>
            </div>

            {feedback && (
              <div className="mt-4 rounded-2xl bg-red-500/20 px-4 py-3 text-xs font-bold text-red-100 ring-1 ring-red-400/40">
                {feedback}
              </div>
            )}
          </div>
        </div>

        {/* Resultados de búsqueda o cola pendiente */}
        {search.trim() ? (
          matches.length === 0 ? (
            <div className="rounded-3xl border border-[#14235C]/10 bg-white p-8 text-center shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
              <p className="text-sm font-bold text-[#14235C]">
                Sin coincidencias para &ldquo;{search}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[#14235C]/60">
                Verifica el número de dorsal, la cédula o el nombre completo.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {matches.map((r) => {
                const canDeliver =
                  r.status !== "CANCELLED" && r.status !== "REJECTED";
                const isDelivered = Boolean(r.deliveredAt);

                return (
                  <div
                    key={r.id}
                    className="rounded-3xl border border-[#14235C]/10 bg-white p-5 shadow-[0_4px_20px_rgba(11,22,54,0.06)] sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#14235C]/60">
                          {CATEGORY_SHORT[r.category]} · {r.documentId}
                        </p>
                        <h3 className="mt-1 truncate text-xl font-extrabold text-[#14235C]">
                          {r.fullName}
                        </h3>
                        {r.paymentRef && (
                          <p className="mt-0.5 text-xs font-medium text-[#14235C]/60">
                            Ref. {r.paymentRef} · {r.phone}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 rounded-2xl bg-[#14235C] px-4 py-2.5 text-center text-white">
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
                        <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50 p-4 text-xs font-semibold text-amber-900 ring-1 ring-amber-300">
                          <AlertTriangle
                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                            aria-hidden="true"
                          />
                          <span>
                            Kit entregado el{" "}
                            <strong>
                              {new Date(r.deliveredAt!).toLocaleString("es-VE")}
                            </strong>{" "}
                            por{" "}
                            <strong>
                              {r.deliveredBy?.name ?? "Usuario del comité"}
                            </strong>
                            .
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() => handleDelivery(r.id, "revert")}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-300 bg-white py-3 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                        >
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          {busyId === r.id ? "Procesando..." : "Deshacer entrega"}
                        </button>
                      </div>
                    ) : (
                      <div className="mt-5">
                        {!canDeliver && (
                          <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                            No habilitado: esta inscripción fue anulada.
                          </p>
                        )}
                        <button
                          type="button"
                          disabled={!canDeliver || busyId === r.id}
                          onClick={() => handleDelivery(r.id, "deliver")}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-[0.99] disabled:bg-slate-300 disabled:shadow-none"
                        >
                          <PackageCheck
                            className="h-5 w-5"
                            aria-hidden="true"
                          />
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
          )
        ) : (
          <div className="rounded-3xl border border-[#14235C]/10 bg-white p-5 shadow-[0_2px_12px_rgba(11,22,54,0.04)] sm:p-6">
            <div className="flex items-center justify-between border-b border-[#14235C]/8 pb-3">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#14235C]">
                  Próximos kits por entregar
                </h3>
                <p className="mt-0.5 text-xs text-[#14235C]/60">
                  Despacha directamente o escribe arriba para buscar a un atleta
                </p>
              </div>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#F26A1B] tabular-nums">
                {pendingCount} pendientes
              </span>
            </div>

            {pendingQueue.length === 0 ? (
              <div className="py-10 text-center">
                <CheckCircle2
                  className="mx-auto h-8 w-8 text-emerald-500"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-bold text-[#14235C]">
                  ¡Todos los kits han sido entregados!
                </p>
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-[#14235C]/8">
                {pendingQueue.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="shrink-0 rounded-xl bg-[#14235C] px-3 py-1.5 text-xs font-extrabold tabular-nums text-white">
                        {formatDorsal(r.dorsal)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#14235C]">
                          {r.fullName}
                        </p>
                        <p className="truncate text-xs text-[#14235C]/60 tabular-nums">
                          {r.documentId} · {CATEGORY_SHORT[r.category]}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => handleDelivery(r.id, "deliver")}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {busyId === r.id ? "Entregando..." : "Entregar kit"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Columna derecha: KPIs de entrega e historial reciente */}
      <div className="space-y-5 lg:col-span-5">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-3xl border border-[#14235C]/10 bg-white p-4 shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#14235C]/60">
              Inscritos
            </p>
            <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#14235C]">
              {totalActive}
            </p>
          </div>
          <div className="rounded-3xl border border-emerald-500/20 bg-white p-4 shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-700">
              Entregados
            </p>
            <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-emerald-700">
              {deliveredCount}
            </p>
          </div>
          <div className="rounded-3xl border border-[#F26A1B]/25 bg-white p-4 shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#F26A1B]">
              Por entregar
            </p>
            <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#F26A1B]">
              {pendingCount}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-[#14235C]/10 bg-white p-5 shadow-[0_2px_12px_rgba(11,22,54,0.04)] sm:p-6">
          <div className="flex items-center justify-between border-b border-[#14235C]/8 pb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#14235C]">
              Últimas entregas realizadas
            </h3>
            <Clock className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>

          {recentDeliveries.length === 0 ? (
            <div className="py-10 text-center">
              <PackageCheck
                className="mx-auto h-8 w-8 text-[#14235C]/25"
                aria-hidden="true"
              />
              <p className="mt-2 text-xs font-semibold text-[#14235C]/60">
                Aún no se ha registrado ninguna entrega de kit.
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[#14235C]/8">
              {recentDeliveries.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="shrink-0 rounded-xl bg-emerald-100 px-2.5 py-1 text-xs font-extrabold tabular-nums text-emerald-800">
                      {formatDorsal(r.dorsal)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#14235C]">
                        {r.fullName}
                      </p>
                      <p className="truncate text-[11px] text-[#14235C]/60">
                        {new Date(r.deliveredAt!).toLocaleTimeString("es-VE", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        · {r.deliveredBy?.name ?? "Comité"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => handleDelivery(r.id, "revert")}
                    title="Deshacer entrega"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#14235C]/15 px-2.5 py-1 text-[11px] font-bold text-[#14235C]/70 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Deshacer
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
