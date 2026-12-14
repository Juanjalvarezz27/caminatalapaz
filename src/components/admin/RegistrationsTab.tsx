"use client";

import { useMemo, useState } from "react";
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
    reg.status === "APPROVED"
      ? `Hola ${reg.fullName}, tu inscripción (${reg.code}) a la Carrera 10K Trujillo fue APROBADA. Tu número de dorsal es ${formatDorsal(reg.dorsal)}. Entrega del kit el domingo 31/01/2027 de 6:00 a 7:00 a. m. en la salida.`
      : reg.status === "REJECTED"
        ? `Hola ${reg.fullName}, revisamos tu inscripción (${reg.code}) a la Carrera 10K Trujillo y el pago fue rechazado (${reg.rejectionReason ?? "verifica tu comprobante"}). Contáctanos para regularizar.`
        : `Hola ${reg.fullName}, te escribimos del comité de la Carrera 10K Trujillo respecto a tu inscripción (${reg.code}).`;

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

  const [selected, setSelected] = useState<AdminRegistration | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Partial<AdminRegistration>>({});
  const [rejectReason, setRejectReason] = useState("");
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return registrations.filter((r) => {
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
        dorsalStr.includes(q)
      );
    });
  }, [
    registrations,
    query,
    categoryFilter,
    sexFilter,
    statusFilter,
    deliveryFilter,
  ]);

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

  return (
    <div className="space-y-4">
      {/* Barra de búsqueda, filtros y acciones */}
      <div className="rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-[#14235C]/8">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, cédula, código o dorsal..."
            className="w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-2.5 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white md:max-w-sm"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setManualError(null);
                setManualOpen(true);
              }}
              className="rounded-full bg-[#F26A1B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#dc5b11]"
            >
              + Registro presencial
            </button>
            <a
              href="/api/admin/export"
              className="rounded-full bg-[#14235C] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1e337f]"
            >
              Exportar Excel/CSV
            </a>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs font-semibold text-[#14235C]"
          >
            <option value="ALL">Todas las categorías</option>
            <option value="LIBRE_MASCULINO">Libre Masculino</option>
            <option value="LIBRE_FEMENINO">Libre Femenino</option>
            <option value="ADULTOS_MAYORES">Adultos Mayores (51+)</option>
          </select>

          <select
            value={sexFilter}
            onChange={(e) => setSexFilter(e.target.value)}
            className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs font-semibold text-[#14235C]"
          >
            <option value="ALL">Ambos sexos</option>
            <option value="MASCULINO">Masculino</option>
            <option value="FEMENINO">Femenino</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs font-semibold text-[#14235C]"
          >
            <option value="ALL">Todos los pagos</option>
            <option value="PENDING">Pendientes</option>
            <option value="APPROVED">Aprobados</option>
            <option value="REJECTED">Rechazados</option>
            <option value="CANCELLED">Anulados</option>
          </select>

          <select
            value={deliveryFilter}
            onChange={(e) => setDeliveryFilter(e.target.value)}
            className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs font-semibold text-[#14235C]"
          >
            <option value="ALL">Toda entrega</option>
            <option value="DELIVERED">Kit entregado</option>
            <option value="PENDING">Kit no entregado</option>
          </select>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-[24px] bg-white shadow-sm ring-1 ring-[#14235C]/8">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-[#14235C] text-white">
              <tr>
                <th className="px-4 py-3 font-bold">Dorsal</th>
                <th className="px-4 py-3 font-bold">Participante</th>
                <th className="px-4 py-3 font-bold">Cédula</th>
                <th className="px-4 py-3 font-bold">Edad / Sexo</th>
                <th className="px-4 py-3 font-bold">Categoría</th>
                <th className="px-4 py-3 font-bold">Teléfono</th>
                <th className="px-4 py-3 font-bold">Pago</th>
                <th className="px-4 py-3 font-bold">Entrega</th>
                <th className="px-4 py-3 text-right font-bold">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#14235C]/8">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-8 text-center text-sm font-medium text-[#14235C]/60"
                  >
                    No hay registros que coincidan con el filtro actual.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F5F5F7]/70">
                    <td className="px-4 py-3 font-extrabold tabular-nums text-[#14235C]">
                      {formatDorsal(r.dorsal)}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#14235C]">
                      {r.fullName}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#14235C]/80">
                      {r.documentId}
                    </td>
                    <td className="px-4 py-3 text-[#14235C]/80">
                      {r.ageAtEvent} · {r.sex === "FEMENINO" ? "F" : "M"}
                    </td>
                    <td className="px-4 py-3 text-[#14235C]/80">
                      {CATEGORY_SHORT[r.category]}
                    </td>
                    <td className="px-4 py-3 text-[#14235C]/80">{r.phone}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          r.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-800"
                            : r.status === "PENDING"
                              ? "bg-[#F5A623]/25 text-[#9a6204]"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {STATUS_LABELS[r.status]}
                        {r.isCourtesy ? " (Cort.)" : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          r.deliveredAt
                            ? "bg-emerald-600 text-white"
                            : "bg-[#F5F5F7] text-[#14235C]/65"
                        }`}
                      >
                        {r.deliveredAt ? "Entregado" : "No entregado"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(r);
                          setEditMode(false);
                          setEditForm(r);
                          setRejectReason(r.rejectionReason ?? "");
                          setActionError(null);
                        }}
                        className="rounded-full bg-[#14235C]/10 px-3 py-1.5 font-bold text-[#14235C] hover:bg-[#14235C] hover:text-white"
                      >
                        Ver ficha
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal ficha completa */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1FB5D6]">
                  {selected.code} · Dorsal {formatDorsal(selected.dorsal)}
                </p>
                <h3 className="text-xl font-extrabold text-[#14235C]">
                  {selected.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full bg-[#F5F5F7] px-3 py-1.5 text-xs font-bold text-[#14235C]"
              >
                Cerrar
              </button>
            </div>

            {actionError && (
              <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
                {actionError}
              </div>
            )}

            {editMode ? (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={editForm.fullName ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, fullName: e.target.value }))
                  }
                  placeholder="Nombre completo"
                  className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-sm"
                />
                <input
                  value={editForm.documentId ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, documentId: e.target.value }))
                  }
                  placeholder="Cédula"
                  className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-sm"
                />
                <input
                  value={editForm.phone ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="Teléfono"
                  className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-sm"
                />
                <input
                  value={editForm.email ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="Correo"
                  className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-sm"
                />
                <div className="flex gap-2 sm:col-span-2">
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
                    className="rounded-full bg-[#14235C] px-5 py-2 text-xs font-bold text-white"
                  >
                    Guardar cambios
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="rounded-full border border-[#14235C]/20 px-5 py-2 text-xs font-bold text-[#14235C]"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[#F5F5F7] p-4 sm:grid-cols-2">
                  <p>
                    <strong>Cédula:</strong> {selected.documentId}
                  </p>
                  <p>
                    <strong>Edad / Sexo:</strong> {selected.ageAtEvent} años (
                    {selected.sex})
                  </p>
                  <p>
                    <strong>Categoría:</strong>{" "}
                    {CATEGORY_SHORT[selected.category]}
                  </p>
                  <p>
                    <strong>Teléfono:</strong> {selected.phone}
                  </p>
                  <p>
                    <strong>Correo:</strong> {selected.email}
                  </p>
                  <p>
                    <strong>Ubicación:</strong> {selected.municipality},{" "}
                    {selected.state}
                  </p>
                  {selected.club && (
                    <p>
                      <strong>Club:</strong> {selected.club}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-1">
                  <p className="font-bold text-[#14235C]">Salud y emergencia</p>
                  <p>
                    <strong>Tipo de sangre:</strong> {selected.bloodType}
                  </p>
                  <p>
                    <strong>Notas médicas:</strong>{" "}
                    {selected.medicalNotes || "Ninguna"}
                  </p>
                  <p>
                    <strong>Emergencia:</strong> {selected.emergencyName} (
                    {selected.emergencyPhone})
                  </p>
                  {selected.guardianName && (
                    <p className="pt-1 text-[#9a6204]">
                      <strong>Representante:</strong> {selected.guardianName} ·
                      CI {selected.guardianDocument} · {selected.guardianPhone}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-2">
                  <p className="font-bold text-[#14235C]">Pago y comprobante</p>
                  <p>
                    <strong>Estado:</strong> {STATUS_LABELS[selected.status]}{" "}
                    {selected.isCourtesy
                      ? `(Cortesía ${selected.courtesyCode?.code ?? ""})`
                      : `· Ref: ${selected.paymentRef ?? "---"} · Bs. ${selected.amountVes ?? "---"}`}
                  </p>
                  {selected.receiptUrl && (
                    <a
                      href={selected.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex rounded-full bg-[#1FB5D6] px-4 py-1.5 text-xs font-bold text-[#14235C]"
                    >
                      Abrir comprobante adjunto ↗
                    </a>
                  )}
                </div>

                {/* Acciones de aprobación / rechazo / WhatsApp */}
                <div className="space-y-3 border-t border-[#14235C]/10 pt-4">
                  <div className="flex flex-wrap gap-2">
                    {selected.status !== "APPROVED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(selected.id, { action: "approve" }, true)
                        }
                        className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Aprobar y asignar dorsal
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditMode(true)}
                      className="rounded-full bg-[#14235C]/10 px-4 py-2 text-xs font-bold text-[#14235C]"
                    >
                      Editar datos
                    </button>
                    <a
                      href={buildWhatsAppUrl(selected)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-[#1FB5D6]/20 px-4 py-2 text-xs font-bold text-[#0e7c96]"
                    >
                      Avisar por WhatsApp
                    </a>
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
                        className="rounded-full bg-slate-200 px-4 py-2 text-xs font-bold text-slate-700"
                      >
                        Anular
                      </button>
                    )}
                  </div>

                  {selected.status !== "REJECTED" && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Motivo de rechazo (opcional)"
                        className="w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            selected.id,
                            {
                              action: "reject",
                              rejectionReason: rejectReason,
                            },
                            true,
                          )
                        }
                        className="shrink-0 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white"
                      >
                        Rechazar pago
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal registro presencial */}
      {manualOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleManualSubmit}
            className="max-h-[90vh] w-full max-w-xl space-y-3 overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold text-[#14235C]">
              Registro presencial manual
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Nombres y apellidos *"
                value={manualForm.fullName}
                onChange={(e) =>
                  setManualForm((p) => ({ ...p, fullName: e.target.value }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm sm:col-span-2"
              />
              <input
                required
                placeholder="Cédula o pasaporte *"
                value={manualForm.documentId}
                onChange={(e) =>
                  setManualForm((p) => ({ ...p, documentId: e.target.value }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm"
              />
              <input
                required
                type="date"
                value={manualForm.birthDate}
                onChange={(e) =>
                  setManualForm((p) => ({ ...p, birthDate: e.target.value }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm"
              />
              <select
                value={manualForm.sex}
                onChange={(e) =>
                  setManualForm((p) => ({
                    ...p,
                    sex: e.target.value as "FEMENINO" | "MASCULINO",
                  }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm"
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
                className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Correo electrónico *"
                value={manualForm.email}
                onChange={(e) =>
                  setManualForm((p) => ({ ...p, email: e.target.value }))
                }
                className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm sm:col-span-2"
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
                className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm"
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
                className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-[#14235C]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={manualForm.approveImmediately}
                  onChange={(e) =>
                    setManualForm((p) => ({
                      ...p,
                      approveImmediately: e.target.checked,
                    }))
                  }
                />
                Aprobar y asignar dorsal inmediatamente
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={manualForm.isCourtesy}
                  onChange={(e) =>
                    setManualForm((p) => ({
                      ...p,
                      isCourtesy: e.target.checked,
                    }))
                  }
                />
                Es cortesía
              </label>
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
                className="rounded-full bg-[#F26A1B] px-5 py-2.5 text-xs font-bold text-white"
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
