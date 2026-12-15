"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  MessageCircle,
  Pencil,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import { formatDorsal } from "@/lib/domain";
import { BLOOD_TYPES } from "@/lib/registration-schema";
import {
  CATEGORY_SHORT,
  STATUS_LABELS,
  type AdminRegistration,
} from "./types";

function buildWhatsAppUrl(reg: AdminRegistration): string {
  const digits = reg.phone.replace(/\D/g, "");
  const international = digits.startsWith("0")
    ? `58${digits.slice(1)}`
    : digits.startsWith("58")
      ? digits
      : `58${digits}`;

  const msg =
    reg.status === "CANCELLED" || reg.status === "REJECTED"
      ? `Hola ${reg.fullName}, te escribimos del comité de la Carrera 10K Trujillo respecto a tu inscripción (${reg.code}).`
      : `Hola ${reg.fullName}, estás inscrito en la Carrera 10K Trujillo (${reg.code}). Tu número de dorsal es ${formatDorsal(reg.dorsal)}. Entrega del kit el sábado 30/01/2027 a las 5:00 p. m. en el Hotel Country del Municipio Trujillo.`;

  return `https://wa.me/${international}?text=${encodeURIComponent(msg)}`;
}

export function RegistrationsTab({
  registrations,
  onRefresh,
}: {
  registrations: AdminRegistration[];
  onRefresh: () => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [sexFilter, setSexFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deliveryFilter, setDeliveryFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const [selected, setSelected] = useState<AdminRegistration | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Partial<AdminRegistration>>({});
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [manualOpen, setManualOpen] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);
  const [manualForm, setManualForm] = useState({
    fullName: "",
    documentId: "",
    birthDate: "1995-01-01",
    sex: "MASCULINO" as "FEMENINO" | "MASCULINO",
    phone: "",
    email: "",
    state: "Trujillo",
    municipality: "Trujillo",
    club: "",
    bloodType: "No sé" as (typeof BLOOD_TYPES)[number],
    medicalNotes: "",
    emergencyName: "",
    emergencyPhone: "",
    isCourtesy: false,
    paymentRef: "PRESENCIAL",
    approveImmediately: true,
  });

  const hasActiveFilters =
    Boolean(query.trim()) ||
    categoryFilter !== "ALL" ||
    sexFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    deliveryFilter !== "ALL";

  function clearFilters() {
    setQuery("");
    setCategoryFilter("ALL");
    setSexFilter("ALL");
    setStatusFilter("ALL");
    setDeliveryFilter("ALL");
    setPage(1);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return registrations
      .filter((r) => {
        if (categoryFilter !== "ALL" && r.category !== categoryFilter) return false;
        if (sexFilter !== "ALL" && r.sex !== sexFilter) return false;
        if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
        if (deliveryFilter === "DELIVERED" && !r.deliveredAt) return false;
        if (deliveryFilter === "PENDING" && r.deliveredAt) return false;

        if (!q) return true;
        const dorsalStr = r.dorsal != null ? formatDorsal(r.dorsal) : "";
        return (
          r.fullName.toLowerCase().includes(q) ||
          r.documentId.toLowerCase().includes(q) ||
          r.code.toLowerCase().includes(q) ||
          (r.paymentRef?.toLowerCase().includes(q) ?? false) ||
          dorsalStr.includes(q)
        );
      })
      .sort((a, b) => {
        const da = a.dorsal ?? Number.MAX_SAFE_INTEGER;
        const db = b.dorsal ?? Number.MAX_SAFE_INTEGER;
        if (da !== db) return da - db;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [
    registrations,
    query,
    categoryFilter,
    sexFilter,
    statusFilter,
    deliveryFilter,
  ]);

  const pageSize = isDesktop ? 30 : 20;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  async function runAction(
    id: string,
    payload: Record<string, unknown>,
    closeAfter = false,
  ) {
    setBusy(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/registrations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setActionError(json.error ?? "No se pudo completar la acción.");
        return;
      }
      await onRefresh();
      if (closeAfter) {
        setSelected(null);
        setEditMode(false);
      }
    } catch {
      setActionError("Error de conexión.");
    } finally {
      setBusy(false);
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    setManualError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(manualForm),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setManualError(json.error ?? "No se pudo registrar.");
        return;
      }
      await onRefresh();
      setManualOpen(false);
      setManualForm((prev) => ({
        ...prev,
        fullName: "",
        documentId: "",
        phone: "",
        email: "",
        club: "",
        medicalNotes: "",
        emergencyName: "",
        emergencyPhone: "",
      }));
    } catch {
      setManualError("Error de conexión.");
    } finally {
      setBusy(false);
    }
  }

  function openDetail(reg: AdminRegistration) {
    setSelected(reg);
    setEditMode(false);
    setEditForm(reg);
    setActionError(null);
  }

  return (
    <div className="space-y-5">
      {/* Barra de controles y filtros */}
      <div className="rounded-3xl border border-[#14235C]/10 bg-white p-4 shadow-[0_2px_12px_rgba(11,22,54,0.04)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#14235C]/8 pb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#14235C]">
              Listado de atletas
            </h2>
            <span className="rounded-full bg-[#f4f7fb] px-3 py-1 text-xs font-bold text-[#14235C]/75 tabular-nums">
              {filtered.length} de {registrations.length}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-[#F26A1B] hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
            <button
              type="button"
              onClick={() => {
                setManualError(null);
                setManualOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F26A1B] px-3 py-2 text-[11px] font-bold text-white shadow-sm shadow-[#F26A1B]/20 transition hover:bg-[#dc5b11] sm:px-4 sm:text-xs"
            >
              <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Presencial</span>
            </button>
            <a
              href="/api/admin/export"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#14235C] px-3 py-2 text-[11px] font-bold text-white transition hover:bg-[#1e337f] sm:px-4 sm:text-xs"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Excel/CSV</span>
            </a>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#14235C]/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Nombre, cédula, dorsal o ref..."
              className="w-full rounded-xl border border-[#14235C]/12 bg-[#f4f7fb] py-2.5 pl-10 pr-9 text-xs font-semibold text-[#14235C] outline-none transition focus:border-[#1FB5D6] focus:bg-white sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#14235C]/50 hover:bg-[#14235C]/10 hover:text-[#14235C]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-auto">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#14235C]/12 bg-[#f4f7fb] px-2.5 py-2.5 text-[11px] font-semibold text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white sm:px-3 sm:text-xs"
            >
              <option value="ALL">Categorías</option>
              <option value="LIBRE_MASCULINO">Libre Masculino</option>
              <option value="LIBRE_FEMENINO">Libre Femenino</option>
              <option value="ADULTOS_MAYORES">Adultos Mayores (51+)</option>
            </select>

            <select
              value={sexFilter}
              onChange={(e) => {
                setSexFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#14235C]/12 bg-[#f4f7fb] px-2.5 py-2.5 text-[11px] font-semibold text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white sm:px-3 sm:text-xs"
            >
              <option value="ALL">Ambos sexos</option>
              <option value="MASCULINO">Masculino</option>
              <option value="FEMENINO">Femenino</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#14235C]/12 bg-[#f4f7fb] px-2.5 py-2.5 text-[11px] font-semibold text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white sm:px-3 sm:text-xs"
            >
              <option value="ALL">Estados</option>
              <option value="APPROVED">Inscritos</option>
              <option value="CANCELLED">Anulados</option>
            </select>

            <select
              value={deliveryFilter}
              onChange={(e) => {
                setDeliveryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#14235C]/12 bg-[#f4f7fb] px-2.5 py-2.5 text-[11px] font-semibold text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white sm:px-3 sm:text-xs"
            >
              <option value="ALL">Toda entrega</option>
              <option value="DELIVERED">Kit entregado</option>
              <option value="PENDING">Kit no entregado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Vista móvil en tarjetas */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#14235C]/10 bg-white p-8 text-center text-sm font-medium text-[#14235C]/60">
            No hay registros que coincidan con el filtro actual.
          </div>
        ) : (
          paginated.map((r) => {
            const isCancelled = r.status === "CANCELLED" || r.status === "REJECTED";
            return (
              <div
                key={r.id}
                className="rounded-3xl border border-[#14235C]/10 bg-white p-4 shadow-[0_2px_12px_rgba(11,22,54,0.04)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-xl bg-[#14235C] px-2.5 py-1 text-xs font-extrabold tabular-nums text-white">
                      {formatDorsal(r.dorsal)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        isCancelled
                          ? "bg-red-100 text-red-700"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {STATUS_LABELS[r.status]}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        r.deliveredAt
                          ? "bg-emerald-600 text-white"
                          : "bg-[#f4f7fb] text-[#14235C]/70"
                      }`}
                    >
                      {r.deliveredAt ? "Entregado" : "Sin retirar"}
                    </span>
                  </div>

                  <a
                    href={buildWhatsAppUrl(r)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Escribir por WhatsApp"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="mt-3">
                  <p className="text-sm font-extrabold leading-snug text-[#14235C]">
                    {r.fullName}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#14235C]/65 tabular-nums">
                    {r.documentId} · {r.ageAtEvent} años ·{" "}
                    {CATEGORY_SHORT[r.category]}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#14235C]/8 pt-3 text-xs">
                  <span className="truncate font-medium text-[#14235C]/75 tabular-nums">
                    {r.isCourtesy
                      ? "Cortesía"
                      : `Ref. ${r.paymentRef ?? "---"} · ${
                          r.amountVes != null
                            ? `Bs. ${r.amountVes}`
                            : `$${r.amountUsd}`
                        }`}
                  </span>
                  <button
                    type="button"
                    onClick={() => openDetail(r)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#14235C] px-3.5 py-1.5 text-[11px] font-bold text-white"
                  >
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    Ver ficha
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Tabla editorial en desktop */}
      <div className="hidden overflow-hidden rounded-3xl border border-[#14235C]/10 bg-white shadow-[0_2px_12px_rgba(11,22,54,0.04)] md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#14235C]/10 bg-[#f4f7fb] text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#14235C]/65">
                <th className="px-5 py-3.5">Dorsal</th>
                <th className="px-4 py-3.5">Atleta</th>
                <th className="px-4 py-3.5">Categoría</th>
                <th className="px-4 py-3.5">Contacto</th>
                <th className="px-4 py-3.5">Pago declarado</th>
                <th className="px-4 py-3.5">Kit</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#14235C]/8">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm font-medium text-[#14235C]/60"
                  >
                    No hay registros que coincidan con el filtro actual.
                  </td>
                </tr>
              ) : (
                paginated.map((r) => {
                  const isCancelled =
                    r.status === "CANCELLED" || r.status === "REJECTED";
                  return (
                    <tr
                      key={r.id}
                      className="transition-colors hover:bg-[#f8fafd]"
                    >
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-xl px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                            isCancelled
                              ? "bg-slate-200 text-slate-600"
                              : "bg-[#14235C] text-white"
                          }`}
                        >
                          {formatDorsal(r.dorsal)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm font-bold text-[#14235C]">
                          {r.fullName}
                        </p>
                        <p className="text-[11px] font-medium text-[#14235C]/60 tabular-nums">
                          {r.documentId} · {r.ageAtEvent} años (
                          {r.sex === "FEMENINO" ? "F" : "M"})
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#14235C]/80">
                        {CATEGORY_SHORT[r.category]}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#14235C] tabular-nums">
                          {r.phone}
                        </p>
                        <p className="max-w-[180px] truncate text-[11px] text-[#14235C]/55">
                          {r.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-flex w-fit rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              isCancelled
                                ? "bg-red-100 text-red-700"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {STATUS_LABELS[r.status]}
                            {r.isCourtesy ? " · Cortesía" : ""}
                          </span>
                          {!r.isCourtesy && (
                            <span className="text-[11px] font-medium text-[#14235C]/70 tabular-nums">
                              Ref. {r.paymentRef ?? "---"} ·{" "}
                              {r.paymentDate ?? "---"} ·{" "}
                              {r.amountVes != null
                                ? `Bs. ${r.amountVes}`
                                : `$${r.amountUsd}`}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            r.deliveredAt
                              ? "bg-emerald-600 text-white"
                              : "bg-[#f4f7fb] text-[#14235C]/65"
                          }`}
                        >
                          {r.deliveredAt ? "Entregado" : "No entregado"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={buildWhatsAppUrl(r)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Escribir por WhatsApp"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                          >
                            <MessageCircle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                          <button
                            type="button"
                            onClick={() => openDetail(r)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#14235C]/8 px-3.5 py-1.5 text-xs font-bold text-[#14235C] transition hover:bg-[#14235C] hover:text-white"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Ver ficha
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paginación */}
      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#14235C]/10 bg-white px-5 py-3.5 text-xs shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
          <p className="font-semibold text-[#14235C]/70 tabular-nums">
            Mostrando{" "}
            <strong className="text-[#14235C]">
              {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filtered.length)}
            </strong>{" "}
            de <strong className="text-[#14235C]">{filtered.length}</strong>{" "}
            ({pageSize} por página)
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
      )}

      {/* Modal ficha completa */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07122e]/70 p-3 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-white shadow-2xl">
            {/* Cabecera fija oscura */}
            <div className="shrink-0 bg-[#0b153a] text-white">
              <div className="h-[3px] w-full bg-gradient-to-r from-[#F26A1B] via-[#F5A623] to-[#1FB5D6]" />
              <div className="flex items-start justify-between gap-3 px-5 py-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 text-center">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-[#1FB5D6]">
                      Dorsal
                    </p>
                    <p className="text-xl font-extrabold tabular-nums text-white">
                      {formatDorsal(selected.dorsal)}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-white/70">
                        {selected.code}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          selected.status === "CANCELLED" ||
                          selected.status === "REJECTED"
                            ? "bg-red-500/20 text-red-200"
                            : "bg-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        {STATUS_LABELS[selected.status]}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          selected.deliveredAt
                            ? "bg-emerald-500 text-white"
                            : "bg-white/15 text-white/80"
                        }`}
                      >
                        {selected.deliveredAt ? "Kit entregado" : "Sin retirar"}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-extrabold leading-snug text-white sm:text-xl">
                      {selected.fullName}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Cerrar ficha"
                  className="shrink-0 rounded-full bg-white/10 p-2 text-white/80 transition hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Cuerpo scrollable */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
              {actionError && (
                <div className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
                  {actionError}
                </div>
              )}

              {editMode ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#14235C]/65">
                      Nombre completo
                    </label>
                    <input
                      value={editForm.fullName ?? ""}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, fullName: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#14235C]/65">
                      Cédula
                    </label>
                    <input
                      value={editForm.documentId ?? ""}
                      onChange={(e) =>
                        setEditForm((p) => ({
                          ...p,
                          documentId: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#14235C]/65">
                      Teléfono
                    </label>
                    <input
                      value={editForm.phone ?? ""}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#14235C]/65">
                      Correo
                    </label>
                    <input
                      value={editForm.email ?? ""}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, email: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 sm:col-span-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          selected.id,
                          {
                            action: "update",
                            fullName: editForm.fullName,
                            documentId: editForm.documentId,
                            phone: editForm.phone,
                            email: editForm.email,
                          },
                          true,
                        )
                      }
                      className="rounded-full bg-[#14235C] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#1e337f]"
                    >
                      Guardar cambios
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditMode(false)}
                      className="rounded-full border border-[#14235C]/20 px-5 py-2.5 text-xs font-bold text-[#14235C]"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Datos del atleta */}
                  <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#14235C]/10 bg-[#f8fafd] p-4 sm:grid-cols-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/55">
                        Cédula
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#14235C] tabular-nums sm:text-sm">
                        {selected.documentId}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/55">
                        Edad / Sexo
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#14235C] sm:text-sm">
                        {selected.ageAtEvent} años ·{" "}
                        {selected.sex === "FEMENINO" ? "Fem." : "Masc."}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/55">
                        Categoría
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#14235C] sm:text-sm">
                        {CATEGORY_SHORT[selected.category]}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/55">
                        Teléfono
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#14235C] tabular-nums sm:text-sm">
                        {selected.phone}
                      </p>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/55">
                        Correo
                      </p>
                      <p className="mt-0.5 truncate text-xs font-bold text-[#14235C] sm:text-sm">
                        {selected.email}
                      </p>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/55">
                        Ubicación
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#14235C] sm:text-sm">
                        {selected.municipality}, {selected.state}
                      </p>
                    </div>
                    {selected.club && (
                      <div className="col-span-2 sm:col-span-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/55">
                          Club / Equipo
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-[#14235C] sm:text-sm">
                          {selected.club}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Salud y emergencia */}
                  <div className="rounded-2xl border border-[#14235C]/10 bg-white p-4">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#14235C]/65">
                      Salud y emergencia
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/50">
                          Notas médicas
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-[#14235C] sm:text-sm">
                          {selected.medicalNotes || "Ninguna"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/50">
                          Contacto de emergencia
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-[#14235C] sm:text-sm">
                          {selected.emergencyName} ·{" "}
                          <span className="tabular-nums text-[#0e7c96]">
                            {selected.emergencyPhone}
                          </span>
                        </p>
                      </div>
                      {selected.guardianName && (
                        <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 sm:col-span-2">
                          <strong>Representante legal:</strong>{" "}
                          {selected.guardianName} · CI{" "}
                          {selected.guardianDocument} ·{" "}
                          {selected.guardianPhone}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Pago declarado */}
                  <div className="rounded-2xl border border-emerald-500/20 bg-emerald-50/40 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-emerald-800">
                        Pago declarado
                      </p>
                      {selected.receiptUrl && (
                        <a
                          href={selected.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#14235C] px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#1e337f]"
                        >
                          Ver comprobante ↗
                        </a>
                      )}
                    </div>

                    {selected.isCourtesy ? (
                      <p className="mt-2 text-xs font-bold text-[#14235C] sm:text-sm">
                        Modalidad: Cortesía {selected.courtesyCode?.code ?? ""}
                      </p>
                    ) : (
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        <div className="rounded-xl bg-white p-2.5 ring-1 ring-[#14235C]/8">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/50">
                            Referencia
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-[#14235C] tabular-nums sm:text-sm">
                            {selected.paymentRef ?? "---"}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white p-2.5 ring-1 ring-[#14235C]/8">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/50">
                            Fecha
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-[#14235C] tabular-nums sm:text-sm">
                            {selected.paymentDate ?? "---"}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white p-2.5 ring-1 ring-[#14235C]/8">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/50">
                            Monto
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-emerald-700 tabular-nums sm:text-sm">
                            {selected.amountVes != null
                              ? `Bs. ${selected.amountVes}`
                              : `$${selected.amountUsd}`}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Pie fijo con acciones ordenadas */}
            {!editMode && (
              <div className="shrink-0 border-t border-[#14235C]/10 bg-[#f8fafd] px-5 py-3.5 sm:px-6">
                <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-between">
                  <div className="contents sm:flex sm:gap-2">
                    <button
                      type="button"
                      onClick={() => setEditMode(true)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#14235C]/15 bg-white px-4 py-2.5 text-xs font-bold text-[#14235C] transition hover:bg-[#14235C] hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Editar datos
                    </button>
                    <a
                      href={buildWhatsAppUrl(selected)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                    >
                      <MessageCircle
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      WhatsApp
                    </a>
                  </div>

                  {selected.status !== "CANCELLED" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        if (
                          confirm(
                            "¿Seguro deseas anular esta inscripción y liberar el cupo/dorsal?",
                          )
                        ) {
                          runAction(selected.id, { action: "cancel" }, true);
                        }
                      }}
                      className="col-span-2 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-600 hover:text-white sm:col-span-1"
                    >
                      Anular inscripción
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal registro presencial */}
      {manualOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07122e]/65 p-4">
          <form
            onSubmit={handleManualSubmit}
            className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-3xl border border-[#14235C]/10 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#14235C]/10 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#14235C]">
                  Registro presencial
                </h3>
                <p className="text-xs text-[#14235C]/65">
                  Queda inscrito con su dorsal asignado automáticamente.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                aria-label="Cerrar modal"
                className="rounded-full bg-[#f4f7fb] p-2 text-[#14235C]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Nombres y apellidos *"
                value={manualForm.fullName}
                onChange={(e) =>
                  setManualForm((p) => ({ ...p, fullName: e.target.value }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm sm:col-span-2"
              />
              <input
                required
                placeholder="Cédula o pasaporte *"
                value={manualForm.documentId}
                onChange={(e) =>
                  setManualForm((p) => ({ ...p, documentId: e.target.value }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                type="date"
                value={manualForm.birthDate}
                onChange={(e) =>
                  setManualForm((p) => ({ ...p, birthDate: e.target.value }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm"
              />
              <select
                value={manualForm.sex}
                onChange={(e) =>
                  setManualForm((p) => ({
                    ...p,
                    sex: e.target.value as "FEMENINO" | "MASCULINO",
                  }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm"
              >
                <option value="MASCULINO">Masculino</option>
                <option value="FEMENINO">Femenino</option>
              </select>
              <input
                required
                placeholder="Teléfono WhatsApp *"
                value={manualForm.phone}
                onChange={(e) =>
                  setManualForm((p) => ({ ...p, phone: e.target.value }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Correo electrónico *"
                value={manualForm.email}
                onChange={(e) =>
                  setManualForm((p) => ({ ...p, email: e.target.value }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm sm:col-span-2"
              />
              <input
                required
                placeholder="Contacto emergencia *"
                value={manualForm.emergencyName}
                onChange={(e) =>
                  setManualForm((p) => ({
                    ...p,
                    emergencyName: e.target.value,
                  }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Teléfono emergencia *"
                value={manualForm.emergencyPhone}
                onChange={(e) =>
                  setManualForm((p) => ({
                    ...p,
                    emergencyPhone: e.target.value,
                  }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#f4f7fb] px-3.5 py-2.5 text-sm"
              />
            </div>

            {manualError && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                {manualError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="rounded-full border border-[#14235C]/20 px-5 py-2.5 text-xs font-bold text-[#14235C]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[#F26A1B] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#dc5b11]"
              >
                {busy ? "Guardando..." : "Registrar"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
