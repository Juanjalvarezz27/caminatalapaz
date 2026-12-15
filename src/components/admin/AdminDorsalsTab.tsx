"use client";

import { useMemo, useState } from "react";
import { formatDorsal } from "@/lib/domain";
import { CATEGORY_LABEL, type AdminRegistration } from "./types";

type DorsalFilter = "all" | "free" | "undelivered" | "delivered";

export function AdminDorsalsTab({
  registrations,
  onRefresh,
}: {
  registrations: AdminRegistration[];
  onRefresh: () => Promise<void>;
}) {
  const [filter, setFilter] = useState<DorsalFilter>("all");
  const [selected, setSelected] = useState<{
    num: number;
    reg: AdminRegistration | null;
  } | null>(null);
  const [newDorsalInput, setNewDorsalInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const byDorsal = useMemo(() => {
    const map = new Map<number, AdminRegistration>();
    for (const r of registrations) {
      if (r.dorsal != null) {
        map.set(r.dorsal, r);
      }
    }
    return map;
  }, [registrations]);

  const highestAssigned = useMemo(() => {
    let highest = -1;
    for (const r of registrations) {
      if (r.dorsal != null && r.dorsal > highest) {
        highest = r.dorsal;
      }
    }
    return highest;
  }, [registrations]);

  const slots = useMemo(() => {
    if (highestAssigned < 0) return [];
    const list: { num: number; reg: AdminRegistration | null }[] = [];
    for (let num = 0; num <= highestAssigned; num += 1) {
      const reg = byDorsal.get(num) ?? null;
      if (filter === "free" && reg) continue;
      if (filter === "undelivered" && (!reg || reg.deliveredAt)) continue;
      if (filter === "delivered" && (!reg || !reg.deliveredAt)) continue;
      list.push({ num, reg });
    }
    return list;
  }, [byDorsal, filter, highestAssigned]);

  async function handleReassign(e: React.FormEvent) {
    e.preventDefault();
    if (!selected?.reg) return;
    const parsedNum = Number(newDorsalInput);
    if (!Number.isInteger(parsedNum) || parsedNum < 0) {
      setError("Ingresa un dorsal válido desde 0.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/registrations/${selected.reg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "assign_dorsal", dorsal: parsedNum }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "No se pudo cambiar el dorsal.");
        return;
      }
      await onRefresh();
      setSelected(null);
    } catch {
      setError("Error de conexión.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-[#14235C]/8">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: "Todos (500)" },
              { id: "free", label: "Libres" },
              { id: "undelivered", label: "No entregados" },
              { id: "delivered", label: "Entregados" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                filter === tab.id
                  ? "bg-[#14235C] text-white"
                  : "bg-[#F5F5F7] text-[#14235C]/75 hover:bg-[#e8eaf0]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-slate-200" /> Libre
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#F5A623]" /> No entregado
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500" /> Entregado
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10">
        {slots.map(({ num, reg }) => {
          const isDelivered = Boolean(reg?.deliveredAt);
          const style = !reg
            ? "bg-white text-[#14235C]/60 ring-[#14235C]/10"
            : isDelivered
              ? "bg-emerald-50 text-emerald-900 ring-emerald-300"
              : "bg-amber-50 text-amber-950 ring-amber-300";

          return (
            <button
              key={num}
              type="button"
              onClick={() => {
                setSelected({ num, reg });
                setNewDorsalInput(String(num));
                setError(null);
              }}
              className={`flex flex-col items-start rounded-2xl p-2.5 text-left ring-1 transition hover:scale-[1.02] ${style}`}
            >
              <span className="text-base font-extrabold tabular-nums">
                {formatDorsal(num)}
              </span>
              <span className="mt-0.5 line-clamp-1 text-[10px] font-bold">
                {!reg ? "Libre" : reg.fullName}
              </span>
              <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide opacity-80">
                {!reg ? "Disponible" : isDelivered ? "Entregado" : "No entregado"}
              </span>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#14235C]">
                Dorsal {formatDorsal(selected.num)}
              </h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-bold text-[#14235C]"
              >
                Cerrar
              </button>
            </div>

            {!selected.reg ? (
              <p className="mt-4 text-sm text-[#14235C]/75">
                Este número está libre. Se asignará automáticamente al siguiente
                pago aprobado o puedes reasignarlo desde un atleta existente.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl bg-[#F5F5F7] p-4 text-sm">
                  <p className="font-extrabold text-[#14235C]">
                    {selected.reg.fullName}
                  </p>
                  <p className="text-xs text-[#14235C]/75">
                    Cédula: {selected.reg.documentId} ·{" "}
                    {CATEGORY_LABEL[selected.reg.category]}
                  </p>
                  <p className="mt-2 text-xs font-bold">
                    Estado:{" "}
                    {selected.reg.deliveredAt ? (
                      <span className="text-emerald-700">
                        Entregado (
                        {new Date(selected.reg.deliveredAt).toLocaleString(
                          "es-VE",
                        )}
                        )
                      </span>
                    ) : (
                      <span className="text-amber-700">No entregado</span>
                    )}
                  </p>
                </div>

                <form onSubmit={handleReassign} className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                    Cambiar a otro dorsal libre (desde 000)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newDorsalInput}
                    onChange={(e) => setNewDorsalInput(e.target.value)}
                    className="w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-2.5 text-sm font-bold text-[#14235C]"
                  />
                  {error && (
                    <p className="text-xs font-semibold text-red-600">{error}</p>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-full bg-[#14235C] py-3 text-xs font-bold text-white hover:bg-[#1e337f] disabled:opacity-60"
                  >
                    {saving ? "Guardando..." : "Reasignar dorsal"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
