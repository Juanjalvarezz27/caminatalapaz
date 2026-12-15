"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  Printer,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { formatDorsal, normalizeDocumentId } from "@/lib/domain";
import { openPrintableDorsalList } from "@/lib/printable-list";
import { CATEGORY_SHORT, type AdminRegistration } from "./types";

type DorsalFilter = "all" | "free" | "undelivered" | "delivered";

export function DorsalsTab({
  registrations,
  onRefresh,
}: {
  registrations: AdminRegistration[];
  onRefresh: () => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<DorsalFilter>("all");
  const [page, setPage] = useState(1);
  const [isDesktop, setIsDesktop] = useState(true);

  const [selected, setSelected] = useState<AdminRegistration | null>(null);
  const [newDorsal, setNewDorsal] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const { dorsalMap, highestAssigned, totalActive, deliveredCount } =
    useMemo(() => {
      const map = new Map<number, AdminRegistration>();
      let highest = -1;
      let active = 0;
      let delivered = 0;

      for (const r of registrations) {
        if (r.status !== "CANCELLED" && r.status !== "REJECTED") {
          active += 1;
          if (r.deliveredAt) delivered += 1;
        }
        if (r.dorsal != null) {
          map.set(r.dorsal, r);
          if (r.dorsal > highest) {
            highest = r.dorsal;
          }
        }
      }

      return {
        dorsalMap: map,
        highestAssigned: highest,
        totalActive: active,
        deliveredCount: delivered,
      };
    }, [registrations]);

  const searchMatches = useMemo(() => {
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

  const slots = useMemo(() => {
    if (highestAssigned < 0) return [];
    const list: { num: number; owner: AdminRegistration | null }[] = [];
    for (let num = 0; num <= highestAssigned; num += 1) {
      const owner = dorsalMap.get(num) ?? null;
      if (filter === "free" && owner) continue;
      if (filter === "undelivered" && (!owner || owner.deliveredAt)) continue;
      if (filter === "delivered" && (!owner || !owner.deliveredAt)) continue;
      list.push({ num, owner });
    }
    return list;
  }, [dorsalMap, filter, highestAssigned]);

  const pageSize = isDesktop ? 60 : 30;
  const totalPages = Math.max(1, Math.ceil(slots.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedSlots = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return slots.slice(start, start + pageSize);
  }, [slots, safePage, pageSize]);

  const deliveryPct =
    totalActive > 0
      ? Math.min(100, Math.round((deliveredCount / totalActive) * 100))
      : 0;

  async function handleDelivery(id: string, action: "deliver" | "revert") {
    if (
      action === "revert" &&
      !confirm("¿Seguro deseas deshacer la entrega de este kit y dorsal?")
    ) {
      return;
    }
    setBusyId(id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/registrations/${id}/delivery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage(json.error ?? "No se pudo actualizar la entrega.");
        return;
      }
      await onRefresh();
      if (selected?.id === id) {
        setSelected(null);
      }
    } catch {
      setMessage("Error de conexión al actualizar la entrega.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleReassign(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const parsedNum = Number(newDorsal);
    if (!Number.isInteger(parsedNum) || parsedNum < 0) {
      setMessage("Ingresa un número entero válido desde 0.");
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/registrations/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "assign_dorsal", dorsal: parsedNum }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage(json.error ?? "No se pudo cambiar el dorsal.");
        return;
      }
      await onRefresh();
      setSelected(null);
      setNewDorsal("");
    } catch {
      setMessage("Error de conexión al reasignar dorsal.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Estación de búsqueda y entrega rápida */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b153a] via-[#14235C] to-[#1a2f75] text-white shadow-lg shadow-[#14235C]/15">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#F26A1B] via-[#F5A623] to-[#1FB5D6]" />
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1FB5D6]">
                Entrega conjunta · Día del evento
              </p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-white">
                Dorsales y entrega de kits
              </h2>
              <p className="mt-0.5 text-xs text-white/70">
                Busca por dorsal, cédula o nombre para entregar kit y dorsal
                físico, o selecciona cualquier tarjeta abajo.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openPrintableDorsalList(
                  registrations,
                  "Planilla de Dorsales y Entrega de Kits",
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white hover:text-[#14235C]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Lista imprimible (offline)
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
            <div className="relative lg:col-span-8">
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
                className="w-full rounded-2xl border-2 border-white/15 bg-white py-3.5 pl-12 pr-11 text-sm font-bold text-[#14235C] outline-none transition placeholder:font-medium placeholder:text-[#14235C]/45 focus:border-[#1FB5D6] sm:text-base"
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

            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-3.5 lg:col-span-4">
              <div className="flex items-center justify-between text-xs font-semibold text-white/85">
                <span>
                  Entregados:{" "}
                  <strong className="text-white tabular-nums">
                    {deliveredCount} / {totalActive}
                  </strong>
                </span>
                <span className="font-extrabold tabular-nums text-[#1FB5D6]">
                  {deliveryPct}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#F26A1B] via-[#F5A623] to-[#1FB5D6] transition-all duration-500"
                  style={{ width: `${deliveryPct}%` }}
                />
              </div>
            </div>
          </div>

          {message && !selected && (
            <div className="mt-4 rounded-2xl bg-red-500/20 px-4 py-3 text-xs font-bold text-red-100 ring-1 ring-red-400/40">
              {message}
            </div>
          )}
        </div>
      </div>

      {/* Resultados rápidos cuando hay búsqueda */}
      {search.trim() && (
        <div className="space-y-3">
          {searchMatches.length === 0 ? (
            <div className="rounded-3xl border border-[#14235C]/10 bg-white p-6 text-center text-sm font-semibold text-[#14235C]/65 shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
              No se encontró ningún participante con &ldquo;{search}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {searchMatches.map((r) => {
                const canDeliver =
                  r.status !== "CANCELLED" && r.status !== "REJECTED";
                const isDelivered = Boolean(r.deliveredAt);

                return (
                  <div
                    key={r.id}
                    className="rounded-3xl border border-[#14235C]/10 bg-white p-5 shadow-[0_4px_20px_rgba(11,22,54,0.06)]"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#14235C]/60">
                          {CATEGORY_SHORT[r.category]} · {r.documentId}
                        </p>
                        <h3 className="mt-1 truncate text-lg font-extrabold text-[#14235C]">
                          {r.fullName}
                        </h3>
                        {r.paymentRef && (
                          <p className="mt-0.5 text-xs font-medium text-[#14235C]/60">
                            Ref. {r.paymentRef} · {r.phone}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 rounded-2xl bg-[#14235C] px-4 py-2 text-center text-white">
                        <p className="text-[9px] font-bold uppercase tracking-widest text-[#1FB5D6]">
                          Dorsal
                        </p>
                        <p className="text-2xl font-extrabold tabular-nums">
                          {formatDorsal(r.dorsal)}
                        </p>
                      </div>
                    </div>

                    {isDelivered ? (
                      <div className="mt-4 space-y-2.5">
                        <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-xs font-semibold text-amber-900 ring-1 ring-amber-300">
                          <AlertTriangle
                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                            aria-hidden="true"
                          />
                          <span>
                            Entregado el{" "}
                            <strong>
                              {new Date(r.deliveredAt!).toLocaleString("es-VE")}
                            </strong>{" "}
                            por{" "}
                            <strong>
                              {r.deliveredBy?.name ?? "Comité"}
                            </strong>
                            .
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() => handleDelivery(r.id, "revert")}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-300 bg-white py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          {busyId === r.id ? "Procesando..." : "Deshacer entrega"}
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4">
                        {!canDeliver && (
                          <p className="mb-2.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                            No habilitado: inscripción anulada.
                          </p>
                        )}
                        <button
                          type="button"
                          disabled={!canDeliver || busyId === r.id}
                          onClick={() => handleDelivery(r.id, "deliver")}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:bg-slate-300 disabled:shadow-none"
                        >
                          <PackageCheck
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                          {busyId === r.id
                            ? "Guardando..."
                            : "Marcar kit y dorsal entregado"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Filtros de cuadrícula */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#14235C]/10 bg-white p-4 shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", `Todos (${highestAssigned >= 0 ? highestAssigned + 1 : 0})`],
              ["free", "Libres"],
              ["undelivered", "No entregados"],
              ["delivered", "Entregados"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setFilter(key);
                setPage(1);
              }}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                filter === key
                  ? "bg-[#14235C] text-white"
                  : "bg-[#f4f7fb] text-[#14235C]/75 hover:bg-[#e8ebf2]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-[#14235C]/60">
            <span className="h-3 w-3 rounded-full bg-[#e5e7eb]" /> Libre
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#c74f0b]">
            <span className="h-3 w-3 rounded-full bg-[#F26A1B]" /> No entregado
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700">
            <span className="h-3 w-3 rounded-full bg-emerald-500" /> Entregado
          </span>
        </div>
      </div>

      {/* Cuadrícula progresiva de dorsales */}
      {slots.length === 0 ? (
        <div className="rounded-3xl border border-[#14235C]/10 bg-white p-10 text-center text-sm font-semibold text-[#14235C]/65 shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
          {highestAssigned < 0
            ? "Aún no hay dorsales asignados. Se irán creando desde el 000 conforme se registren participantes."
            : "No hay dorsales que coincidan con el filtro seleccionado."}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {paginatedSlots.map(({ num, owner }) => {
              const isDelivered = Boolean(owner?.deliveredAt);
              const cardStyle = !owner
                ? "bg-white text-[#14235C]/50 ring-[#14235C]/10"
                : isDelivered
                  ? "bg-emerald-50 text-emerald-900 ring-emerald-300"
                  : "bg-[#F26A1B]/12 text-[#14235C] ring-[#F26A1B]/35";

              return (
                <button
                  key={num}
                  type="button"
                  disabled={!owner}
                  onClick={() => {
                    if (owner) {
                      setSelected(owner);
                      setNewDorsal(String(num));
                      setMessage(null);
                    }
                  }}
                  className={`flex flex-col items-center justify-between gap-2 rounded-2xl p-4 text-center ring-1 transition ${cardStyle} ${
                    owner
                      ? "cursor-pointer hover:scale-[1.02] hover:shadow-sm"
                      : "cursor-default"
                  }`}
                >
                  <span className="text-2xl font-extrabold tabular-nums tracking-wider">
                    {formatDorsal(num)}
                  </span>
                  <div className="w-full space-y-0.5">
                    <span className="line-clamp-2 block text-xs font-bold leading-snug">
                      {owner ? owner.fullName : "Libre"}
                    </span>
                    {owner && (
                      <span className="block text-[11px] font-medium opacity-70 tabular-nums">
                        {owner.documentId}
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      !owner
                        ? "bg-[#F5F5F7] text-[#14235C]/50"
                        : isDelivered
                          ? "bg-emerald-600 text-white"
                          : "bg-[#F26A1B] text-white"
                    }`}
                  >
                    {!owner
                      ? "Libre"
                      : isDelivered
                        ? "Entregado"
                        : "No entregado"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#14235C]/10 bg-white px-5 py-3.5 text-xs shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
            <p className="font-semibold text-[#14235C]/70 tabular-nums">
              Mostrando{" "}
              <strong className="text-[#14235C]">
                {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, slots.length)}
              </strong>{" "}
              de <strong className="text-[#14235C]">{slots.length}</strong> (
              {pageSize} por página)
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-1.5 font-bold text-[#14235C] transition hover:bg-[#14235C] hover:text-white disabled:opacity-40 disabled:hover:bg-[#f4f7fb] disabled:hover:text-[#14235C]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Anterior
              </button>
              <span className="px-2 font-bold text-[#14235C] tabular-nums">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-full border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-1.5 font-bold text-[#14235C] transition hover:bg-[#14235C] hover:text-white disabled:opacity-40 disabled:hover:bg-[#f4f7fb] disabled:hover:text-[#14235C]"
              >
                Siguiente
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modal unificado: entregar/deshacer kit + reasignar dorsal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07122e]/65 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#14235C]/10 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#14235C]/10 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F26A1B]">
                  Dorsal {formatDorsal(selected.dorsal)} ·{" "}
                  {CATEGORY_SHORT[selected.category]}
                </p>
                <h3 className="mt-0.5 text-lg font-extrabold text-[#14235C]">
                  {selected.fullName}
                </h3>
                <p className="text-xs font-medium text-[#14235C]/65 tabular-nums">
                  {selected.documentId} · {selected.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Cerrar"
                className="rounded-full bg-[#f4f7fb] p-2 text-[#14235C]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Acción de entrega de kit y dorsal */}
            <div className="mt-4">
              {selected.deliveredAt ? (
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-300">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                      aria-hidden="true"
                    />
                    <span>
                      Entregado el{" "}
                      <strong>
                        {new Date(selected.deliveredAt).toLocaleString("es-VE")}
                      </strong>{" "}
                      por{" "}
                      <strong>
                        {selected.deliveredBy?.name ?? "Comité"}
                      </strong>
                      .
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => handleDelivery(selected.id, "revert")}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-300 bg-white py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    {busyId === selected.id
                      ? "Procesando..."
                      : "Deshacer entrega"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={busyId === selected.id}
                  onClick={() => handleDelivery(selected.id, "deliver")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  <PackageCheck className="h-4 w-4" aria-hidden="true" />
                  {busyId === selected.id
                    ? "Guardando entrega..."
                    : "Marcar kit y dorsal entregado"}
                </button>
              )}
            </div>

            {/* Reasignación de dorsal */}
            <form
              onSubmit={handleReassign}
              className="mt-5 space-y-3 border-t border-[#14235C]/10 pt-4"
            >
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                  Cambiar a otro número libre (desde 000)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={newDorsal}
                  onChange={(e) => setNewDorsal(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-4 py-2.5 text-sm font-bold text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                />
              </div>

              {message && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                  {message}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full border border-[#14235C]/20 px-5 py-2 text-xs font-bold text-[#14235C]"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#14235C] px-5 py-2 text-xs font-bold text-white disabled:opacity-60"
                >
                  {saving ? "Guardando..." : "Guardar dorsal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
