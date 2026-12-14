"use client";

import { useMemo, useState } from "react";
import { formatDorsal } from "@/lib/domain";
import { BLOOD_TYPES } from "@/lib/registration-schema";
import {
  CATEGORY_LABEL,
  STATUS_LABEL,
  type AdminRegistration,
} from "./types";

function buildWhatsappUrl(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `58${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function AdminRegistrationsTab({
  registrations,
  onRefresh,
}: {
  registrations: AdminRegistration[];
  onRefresh: () => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [sexFilter, setSexFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deliveryFilter, setDeliveryFilter] = useState("ALL");

  const [selected, setSelected] = useState<AdminRegistration | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    club: "",
    bloodType: "No sé",
    medicalNotes: "",
    emergencyName: "",
    emergencyPhone: "",
  });
  const [rejectReason, setRejectReason] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [manualOpen, setManualOpen] = useState(false);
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
    emergencyName: "",
    emergencyPhone: "",
    isCourtesy: false,
    paymentRef: "PRESENCIAL",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((r) => {
      if (categoryFilter !== "ALL" && r.category !== categoryFilter) return false;
      if (sexFilter !== "ALL" && r.sex !== sexFilter) return false;
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (deliveryFilter === "DELIVERED" && !r.deliveredAt) return false;
      if (deliveryFilter === "PENDING" && r.deliveredAt) return false;
      if (!q) return true;
      return (
        r.fullName.toLowerCase().includes(q) ||
        r.documentId.toLowerCase().includes(q) ||
        (r.dorsal != null && formatDorsal(r.dorsal).includes(q)) ||
        r.code.toLowerCase().includes(q)
      );
    });
  }, [
    registrations,
    search,
    categoryFilter,
    sexFilter,
    statusFilter,
    deliveryFilter,
  ]);

  function openDetail(reg: AdminRegistration) {
    setSelected(reg);
    setEditMode(false);
    setActionError(null);
    setRejectReason(reg.rejectionReason ?? "");
    setEditForm({
      fullName: reg.fullName,
      phone: reg.phone,
      email: reg.email,
      club: reg.club ?? "",
      bloodType: reg.bloodType,
      medicalNotes: reg.medicalNotes ?? "",
      emergencyName: reg.emergencyName,
      emergencyPhone: reg.emergencyPhone,
    });
  }

  async function runAction(payload: Record<string, unknown>) {
    if (!selected) return;
    setActionBusy(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/registrations/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setActionError(json.error ?? "No se pudo aplicar el cambio.");
        return;
      }
      await onRefresh();
      setSelected(null);
    } catch {
      setActionError("Error de conexión.");
    } finally {
      setActionBusy(false);
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    setActionBusy(true);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...manualForm, approveImmediately: true }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setActionError(json.error ?? "No se pudo registrar.");
        return;
      }
      await onRefresh();
      setManualOpen(false);
    } catch {
      setActionError("Error de conexión.");
    } finally {
      setActionBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-[#14235C]/8 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, cédula o dorsal..."
            className="w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-2.5 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white sm:max-w-xs"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setActionError(null);
                setManualOpen(true);
              }}
              className="rounded-full bg-[#F26A1B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#dc5b11]"
            >
              + Registro presencial
            </button>
            <a
              href="/api/admin/export"
              className="rounded-full bg-[#14235C] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1e337f]"
            >
              Exportar Excel/CSV
            </a>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs font-semibold text-[#14235C]"
          >
            <option value="ALL">Todas las categorías</option>
            <option value="LIBRE_MASCULINO">Libre Masculino</option>
            <option value="LIBRE_FEMENINO">Libre Femenino</option>
            <option value="ADULTOS_MAYORES">Adultos Mayores</option>
          </select>
          <select
            value={sexFilter}
            onChange={(e) => setSexFilter(e.target.value)}
            className="rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs font-semibold text-[#14235C]"
          >
            <option value="ALL">Todos los sexos</option>
            <option value="MASCULINO">Masculino</option>
            <option value="FEMENINO">Femenino</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs font-semibold text-[#14235C]"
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
            className="rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs font-semibold text-[#14235C]"
          >
            <option value="ALL">Toda entrega</option>
            <option value="DELIVERED">Entregados</option>
            <option value="PENDING">No entregados</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-[24px] bg-white shadow-sm ring-1 ring-[#14235C]/8">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="bg-[#14235C] text-white">
              <tr>
                <th className="px-4 py-3 font-bold">Dorsal</th>
                <th className="px-4 py-3 font-bold">Nombre</th>
                <th className="px-4 py-3 font-bold">Cédula</th>
                <th className="px-4 py-3 font-bold">Edad/Sexo</th>
                <th className="px-4 py-3 font-bold">Categoría</th>
                <th className="px-4 py-3 font-bold">Teléfono</th>
                <th className="px-4 py-3 font-bold">Pago</th>
                <th className="px-4 py-3 font-bold">Entrega</th>
                <th className="px-4 py-3 font-bold">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#14235C]/8">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-[#F5F5F7]/70">
                  <td className="px-4 py-3 font-extrabold tabular-nums text-[#14235C]">
                    {formatDorsal(r.dorsal)}
                  </td>
                  <td className="px-4 py-3 font-bold text-[#14235C]">
                    {r.fullName}
                  </td>
                  <td className="px-4 py-3 font-medium">{r.documentId}</td>
                  <td className="px-4 py-3">
                    {r.ageAtEvent} · {r.sex === "FEMENINO" ? "F" : "M"}
                  </td>
                  <td className="px-4 py-3">{CATEGORY_LABEL[r.category]}</td>
                  <td className="px-4 py-3">{r.phone}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        r.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : r.status === "PENDING"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {r.isCourtesy ? "Cortesía" : STATUS_LABEL[r.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {r.deliveredAt ? (
                      <span className="text-emerald-700">Entregado</span>
                    ) : (
                      <span className="text-[#14235C]/55">Pendiente</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openDetail(r)}
                      className="rounded-full bg-[#14235C]/10 px-3 py-1 font-bold text-[#14235C] hover:bg-[#14235C]/20"
                    >
                      Ver ficha
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center font-semibold text-[#14235C]/55"
                  >
                    No hay registros que coincidan con los filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Ficha completa */}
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
                className="rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-bold text-[#14235C]"
              >
                Cerrar
              </button>
            </div>

            {!editMode ? (
              <div className="mt-4 space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[#F5F5F7] p-4 sm:grid-cols-2">
                  <p>
                    <strong>Cédula:</strong> {selected.documentId}
                  </p>
                  <p>
                    <strong>Nacimiento / Edad:</strong> {selected.birthDate} (
                    {selected.ageAtEvent} años)
                  </p>
                  <p>
                    <strong>Categoría:</strong>{" "}
                    {CATEGORY_LABEL[selected.category]}
                  </p>
                  <p>
                    <strong>WhatsApp:</strong> {selected.phone}
                  </p>
                  <p>
                    <strong>Correo:</strong> {selected.email}
                  </p>
                  <p>
                    <strong>Ubicación:</strong> {selected.municipality},{" "}
                    {selected.state}
                  </p>
                  <p>
                    <strong>Club:</strong> {selected.club || "Independiente"}
                  </p>
                  <p>
                    <strong>Tipo de sangre:</strong> {selected.bloodType}
                  </p>
                  <p className="sm:col-span-2">
                    <strong>Notas médicas:</strong>{" "}
                    {selected.medicalNotes || "Ninguna"}
                  </p>
                  <p className="sm:col-span-2">
                    <strong>Emergencia:</strong> {selected.emergencyName} (
                    {selected.emergencyPhone})
                  </p>
                  {selected.guardianName && (
                    <p className="sm:col-span-2 font-semibold text-amber-800">
                      <strong>Representante:</strong> {selected.guardianName} ·{" "}
                      {selected.guardianDocument} · {selected.guardianPhone}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-[#14235C]/10 p-4">
                  <p className="font-bold text-[#14235C]">
                    Pago: {selected.isCourtesy ? "Cortesía" : STATUS_LABEL[selected.status]}
                  </p>
                  {!selected.isCourtesy && (
                    <p className="mt-1 text-xs text-[#14235C]/75">
                      Ref: {selected.paymentRef ?? "---"} · Fecha:{" "}
                      {selected.paymentDate ?? "---"} · Bs.{" "}
                      {selected.amountVes?.toFixed(2) ?? "---"}
                    </p>
                  )}
                  {selected.receiptUrl && (
                    <a
                      href={selected.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex rounded-full bg-[#1FB5D6]/15 px-4 py-1.5 text-xs font-bold text-[#0e7c96] hover:bg-[#1FB5D6]/25"
                    >
                      Ver comprobante adjunto ↗
                    </a>
                  )}
                </div>

                {actionError && (
                  <p className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-700">
                    {actionError}
                  </p>
                )}

                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {selected.status !== "APPROVED" && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => runAction({ action: "approve" })}
                        className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        Aprobar y asignar dorsal
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditMode(true)}
                      className="rounded-full bg-[#14235C] px-4 py-2.5 text-xs font-bold text-white"
                    >
                      Editar datos
                    </button>
                    <a
                      href={buildWhatsappUrl(
                        selected.phone,
                        `Hola ${selected.fullName}, te escribimos del comité de la Carrera 10K Trujillo respecto a tu inscripción ${selected.code}${
                          selected.dorsal
                            ? ` (Dorsal ${formatDorsal(selected.dorsal)})`
                            : ""
                        }.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-[#1FB5D6] px-4 py-2.5 text-xs font-bold text-[#14235C]"
                    >
                      Avisar por WhatsApp
                    </a>
                    {selected.status !== "CANCELLED" && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => {
                          if (window.confirm("¿Anular esta inscripción y liberar cupo/dorsal?")) {
                            runAction({ action: "cancel" });
                          }
                        }}
                        className="rounded-full border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700"
                      >
                        Anular
                      </button>
                    )}
                  </div>

                  {selected.status !== "REJECTED" && (
                    <div className="flex gap-2 pt-2">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Motivo de rechazo (opcional)"
                        className="w-full rounded-xl border border-red-200 px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() =>
                          runAction({
                            action: "reject",
                            rejectionReason: rejectReason,
                          })
                        }
                        className="shrink-0 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
                      >
                        Rechazar pago
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-xs">
                <input
                  value={editForm.fullName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, fullName: e.target.value })
                  }
                  placeholder="Nombre completo"
                  className="w-full rounded-xl border border-[#14235C]/15 px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                    placeholder="Teléfono"
                    className="rounded-xl border border-[#14235C]/15 px-3 py-2"
                  />
                  <input
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                    placeholder="Correo"
                    className="rounded-xl border border-[#14235C]/15 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={editForm.club}
                    onChange={(e) =>
                      setEditForm({ ...editForm, club: e.target.value })
                    }
                    placeholder="Club"
                    className="rounded-xl border border-[#14235C]/15 px-3 py-2"
                  />
                  <select
                    value={editForm.bloodType}
                    onChange={(e) =>
                      setEditForm({ ...editForm, bloodType: e.target.value })
                    }
                    className="rounded-xl border border-[#14235C]/15 px-3 py-2"
                  >
                    {BLOOD_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={editForm.medicalNotes}
                  onChange={(e) =>
                    setEditForm({ ...editForm, medicalNotes: e.target.value })
                  }
                  placeholder="Notas médicas"
                  className="w-full rounded-xl border border-[#14235C]/15 px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={editForm.emergencyName}
                    onChange={(e) =>
                      setEditForm({ ...editForm, emergencyName: e.target.value })
                    }
                    placeholder="Contacto emergencia"
                    className="rounded-xl border border-[#14235C]/15 px-3 py-2"
                  />
                  <input
                    value={editForm.emergencyPhone}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        emergencyPhone: e.target.value,
                      })
                    }
                    placeholder="Tel. emergencia"
                    className="rounded-xl border border-[#14235C]/15 px-3 py-2"
                  />
                </div>
                {actionError && (
                  <p className="font-bold text-red-600">{actionError}</p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() =>
                      runAction({ action: "update", ...editForm })
                    }
                    className="rounded-full bg-[#F26A1B] px-5 py-2.5 font-bold text-white"
                  >
                    Guardar cambios
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="rounded-full bg-[#F5F5F7] px-4 py-2.5 font-bold text-[#14235C]"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Registro presencial */}
      {manualOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#14235C]">
                Inscripción presencial (aprobada con dorsal)
              </h3>
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-bold"
              >
                Cerrar
              </button>
            </div>

            <form onSubmit={handleManualSubmit} className="mt-4 space-y-3 text-xs">
              <input
                required
                placeholder="Nombres y apellidos *"
                value={manualForm.fullName}
                onChange={(e) =>
                  setManualForm({ ...manualForm, fullName: e.target.value })
                }
                className="w-full rounded-xl border border-[#14235C]/15 px-3 py-2.5"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Cédula/Pasaporte *"
                  value={manualForm.documentId}
                  onChange={(e) =>
                    setManualForm({ ...manualForm, documentId: e.target.value })
                  }
                  className="rounded-xl border border-[#14235C]/15 px-3 py-2.5"
                />
                <input
                  type="date"
                  required
                  value={manualForm.birthDate}
                  onChange={(e) =>
                    setManualForm({ ...manualForm, birthDate: e.target.value })
                  }
                  className="rounded-xl border border-[#14235C]/15 px-3 py-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={manualForm.sex}
                  onChange={(e) =>
                    setManualForm({
                      ...manualForm,
                      sex: e.target.value as "FEMENINO" | "MASCULINO",
                    })
                  }
                  className="rounded-xl border border-[#14235C]/15 px-3 py-2.5"
                >
                  <option value="MASCULINO">Masculino</option>
                  <option value="FEMENINO">Femenino</option>
                </select>
                <select
                  value={manualForm.bloodType}
                  onChange={(e) =>
                    setManualForm({
                      ...manualForm,
                      bloodType: e.target.value as (typeof BLOOD_TYPES)[number],
                    })
                  }
                  className="rounded-xl border border-[#14235C]/15 px-3 py-2.5"
                >
                  {BLOOD_TYPES.map((bt) => (
                    <option key={bt} value={bt}>
                      Sangre: {bt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Teléfono WhatsApp *"
                  value={manualForm.phone}
                  onChange={(e) =>
                    setManualForm({ ...manualForm, phone: e.target.value })
                  }
                  className="rounded-xl border border-[#14235C]/15 px-3 py-2.5"
                />
                <input
                  required
                  type="email"
                  placeholder="Correo *"
                  value={manualForm.email}
                  onChange={(e) =>
                    setManualForm({ ...manualForm, email: e.target.value })
                  }
                  className="rounded-xl border border-[#14235C]/15 px-3 py-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Contacto emergencia *"
                  value={manualForm.emergencyName}
                  onChange={(e) =>
                    setManualForm({
                      ...manualForm,
                      emergencyName: e.target.value,
                    })
                  }
                  className="rounded-xl border border-[#14235C]/15 px-3 py-2.5"
                />
                <input
                  required
                  placeholder="Teléfono emergencia *"
                  value={manualForm.emergencyPhone}
                  onChange={(e) =>
                    setManualForm({
                      ...manualForm,
                      emergencyPhone: e.target.value,
                    })
                  }
                  className="rounded-xl border border-[#14235C]/15 px-3 py-2.5"
                />
              </div>
              <label className="flex items-center gap-2 font-semibold text-[#14235C]">
                <input
                  type="checkbox"
                  checked={manualForm.isCourtesy}
                  onChange={(e) =>
                    setManualForm({
                      ...manualForm,
                      isCourtesy: e.target.checked,
                    })
                  }
                />
                Marcar como cortesía
              </label>
              {actionError && (
                <p className="font-bold text-red-600">{actionError}</p>
              )}
              <button
                type="submit"
                disabled={actionBusy}
                className="w-full rounded-full bg-[#F26A1B] py-3 font-bold text-white"
              >
                {actionBusy ? "Registrando..." : "Guardar y asignar dorsal"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
