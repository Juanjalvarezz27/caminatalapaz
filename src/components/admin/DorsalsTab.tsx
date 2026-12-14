"use client";

import { useMemo, useState } from "react";
import { EVENT_CONFIG } from "@/config/event";
import { formatDorsal } from "@/lib/domain";
import type { AdminRegistration } from "./types";

type DorsalFilter = "all" | "free" | "undelivered" | "delivered";

export function DorsalsTab({
  registrations,
  onRefresh,
}: {
  registrations: AdminRegistration[];
  onRefresh: () => Promise<void>;
}) {
  const [filter, setFilter] = useState<DorsalFilter>("all");
  const [selected, setSelected] = useState<AdminRegistration | null>(null);
  const [newDorsal, setNewDorsal] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const dorsalMap = useMemo(() => {
    const map = new Map<number, AdminRegistration>();
    for (const r of registrations) {
      if (r.dorsal != null) {
        map.set(r.dorsal, r);
      }
    }
    return map;
  }, [registrations]);

  const slots = useMemo(() => {
    const list: { num: number; owner: AdminRegistration | null }[] = [];
    for (let num = 1; num <= EVENT_CONFIG.maxCapacity; num += 1) {
      const owner = dorsalMap.get(num) ?? null;
      if (filter === "free" && owner) continue;
      if (filter === "undelivered" && (!owner || owner.deliveredAt)) continue;
      if (filter === "delivered" && (!owner || !owner.deliveredAt)) continue;
      list.push({ num, owner });
    }
    return list;
  }, [dorsalMap, filter]);

  async function handleReassign(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const parsedNum = Number(newDorsal);
    if (!Number.isInteger(parsedNum) || parsedNum < 1 || parsedNum > 500) {
      setMessage("Ingresa un número entre 1 y 500.");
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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-[#14235C]/8">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "Todos (500)"],
              ["free", "Libres"],
              ["undelivered", "No entregados"],
              ["delivered", "Entregados"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                filter === key
                  ? "bg-[#14235C] text-white"
                  : "bg-[#F5F5F7] text-[#14235C]/75 hover:bg-[#e8ebf2]"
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

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10">
        {slots.map(({ num, owner }) => {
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
              className={`flex flex-col items-center justify-between rounded-2xl p-2.5 text-center ring-1 transition ${cardStyle} ${
                owner ? "cursor-pointer hover:scale-[1.02]" : "cursor-default"
              }`}
            >
              <span className="text-base font-extrabold tabular-nums tracking-wider">
                {formatDorsal(num)}
              </span>
              <span className="mt-1 line-clamp-1 w-full text-[10px] font-semibold">
                {owner ? owner.fullName : "Libre"}
              </span>
              <span
                className={`mt-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                  !owner
                    ? "bg-[#F5F5F7] text-[#14235C]/50"
                    : isDelivered
                      ? "bg-emerald-600 text-white"
                      : "bg-[#F26A1B] text-white"
                }`}
              >
                {!owner ? "Libre" : isDelivered ? "Entregado" : "No entregado"}
              </span>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-[#14235C]">
              Dorsal {formatDorsal(selected.dorsal)}
            </h3>
            <p className="mt-1 text-sm font-semibold text-[#14235C]/80">
              {selected.fullName} · {selected.documentId}
            </p>
            <p className="mt-1 text-xs text-[#14235C]/60">
              Estado de entrega:{" "}
              <strong>
                {selected.deliveredAt ? "Entregado" : "No entregado"}
              </strong>
            </p>

            <form onSubmit={handleReassign} className="mt-5 space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                  Cambiar a otro número libre (1–500)
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  required
                  value={newDorsal}
                  onChange={(e) => setNewDorsal(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-bold text-[#14235C]"
                />
              </div>

              {message && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                  {message}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full border border-[#14235C]/20 px-5 py-2.5 text-xs font-bold text-[#14235C]"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#14235C] px-5 py-2.5 text-xs font-bold text-white disabled:opacity-60"
                >
                  {saving ? "Guardando..." : "Guardar cambio"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
