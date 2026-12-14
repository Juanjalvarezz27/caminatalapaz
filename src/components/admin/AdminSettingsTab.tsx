"use client";

import { useState } from "react";
import Image from "next/image";
import { useUploadThing } from "@/lib/uploadthing";
import type { AdminDashboardData } from "./types";

export function AdminSettingsTab({
  data,
  onRefresh,
}: {
  data: AdminDashboardData;
  onRefresh: () => Promise<void>;
}) {
  const [bcvRate, setBcvRate] = useState(String(data.settings.bcvRate));
  const [bcvRateDate, setBcvRateDate] = useState(data.settings.bcvRateDate);
  const [paymentBank, setPaymentBank] = useState(data.settings.paymentBank);
  const [paymentPhone, setPaymentPhone] = useState(data.settings.paymentPhone);
  const [paymentIdNumber, setPaymentIdNumber] = useState(
    data.settings.paymentIdNumber,
  );
  const [registrationsOpen, setRegistrationsOpen] = useState(
    data.settings.registrationsOpen,
  );
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);

  const [newCode, setNewCode] = useState("");
  const [newCodeUses, setNewCodeUses] = useState("10");
  const [newCodeDesc, setNewCodeDesc] = useState("");

  const [sponsorName, setSponsorName] = useState("");
  const [sponsorTier, setSponsorTier] = useState<
    "PREMIUM" | "ORO" | "PLATA" | "BRONZE"
  >("PREMIUM");
  const [sponsorWebsite, setSponsorWebsite] = useState("");
  const [sponsorLogoUrl, setSponsorLogoUrl] = useState("");
  const [sponsorLogoKey, setSponsorLogoKey] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [newAdminUsername, setNewAdminUsername] = useState("");
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [adminMsg, setAdminMsg] = useState<string | null>(null);

  const { startUpload } = useUploadThing("sponsorLogoUploader");

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSettingsMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bcvRate: Number(bcvRate),
        bcvRateDate,
        paymentBank,
        paymentPhone,
        paymentIdNumber,
        registrationsOpen,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setSettingsMsg(json.error ?? "No se pudo guardar.");
      return;
    }
    setSettingsMsg("Configuración guardada correctamente.");
    await onRefresh();
  }

  async function createCourtesyCode(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/courtesy-codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCode,
        maxUses: Number(newCodeUses),
        description: newCodeDesc,
      }),
    });
    if (res.ok) {
      setNewCode("");
      setNewCodeDesc("");
      await onRefresh();
    }
  }

  async function toggleCourtesy(id: string, active: boolean) {
    await fetch(`/api/admin/courtesy-codes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    await onRefresh();
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const uploaded = await startUpload([file]);
      const first = uploaded?.[0];
      if (first) {
        setSponsorLogoUrl(first.ufsUrl);
        setSponsorLogoKey(first.key);
      }
    } finally {
      setUploadingLogo(false);
    }
  }

  async function createSponsor(e: React.FormEvent) {
    e.preventDefault();
    if (!sponsorLogoUrl) return;
    const res = await fetch("/api/admin/sponsors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: sponsorName,
        tier: sponsorTier,
        logoUrl: sponsorLogoUrl,
        logoKey: sponsorLogoKey,
        websiteUrl: sponsorWebsite,
      }),
    });
    if (res.ok) {
      setSponsorName("");
      setSponsorWebsite("");
      setSponsorLogoUrl("");
      setSponsorLogoKey("");
      await onRefresh();
    }
  }

  async function deleteSponsor(id: string) {
    if (!window.confirm("¿Eliminar este patrocinante?")) return;
    await fetch(`/api/admin/sponsors/${id}`, { method: "DELETE" });
    await onRefresh();
  }

  async function createAdminUser(e: React.FormEvent) {
    e.preventDefault();
    setAdminMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: newAdminUsername,
        name: newAdminName,
        password: newAdminPassword,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setAdminMsg(json.error ?? "No se pudo crear el usuario.");
      return;
    }
    setNewAdminUsername("");
    setNewAdminName("");
    setNewAdminPassword("");
    setAdminMsg("Usuario del comité creado.");
    await onRefresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Tasa BCV, Pago Móvil y estado de inscripciones */}
      <form
        onSubmit={saveSettings}
        className="space-y-4 rounded-[26px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8"
      >
        <h2 className="text-lg font-extrabold text-[#14235C]">
          Tasa BCV y Pago Móvil
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#14235C]/70">
              Tasa BCV (Bs por $1)
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={bcvRate}
              onChange={(e) => setBcvRate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#14235C]/70">
              Fecha de la tasa
            </label>
            <input
              type="date"
              required
              value={bcvRateDate}
              onChange={(e) => setBcvRateDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-sm font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#14235C]/70">
            Banco Pago Móvil
          </label>
          <input
            required
            value={paymentBank}
            onChange={(e) => setPaymentBank(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#14235C]/70">
              Teléfono
            </label>
            <input
              required
              value={paymentPhone}
              onChange={(e) => setPaymentPhone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#14235C]/70">
              Cédula / RIF
            </label>
            <input
              required
              value={paymentIdNumber}
              onChange={(e) => setPaymentIdNumber(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center justify-between rounded-2xl bg-[#F5F5F7] px-4 py-3 text-sm font-bold text-[#14235C]">
          <span>Inscripciones abiertas al público</span>
          <input
            type="checkbox"
            checked={registrationsOpen}
            onChange={(e) => setRegistrationsOpen(e.target.checked)}
            className="h-5 w-5 accent-[#F26A1B]"
          />
        </label>

        {settingsMsg && (
          <p className="text-xs font-bold text-emerald-700">{settingsMsg}</p>
        )}

        <button
          type="submit"
          className="w-full rounded-full bg-[#F26A1B] py-3 text-sm font-bold text-white hover:bg-[#dc5b11]"
        >
          Guardar configuración
        </button>
      </form>

      {/* Códigos de cortesía */}
      <div className="space-y-4 rounded-[26px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8">
        <h2 className="text-lg font-extrabold text-[#14235C]">
          Códigos de cortesía
        </h2>

        <form onSubmit={createCourtesyCode} className="grid grid-cols-3 gap-2">
          <input
            required
            placeholder="CÓDIGO"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value.toUpperCase())}
            className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs font-bold uppercase"
          />
          <input
            type="number"
            min={1}
            max={100}
            required
            placeholder="Usos"
            value={newCodeUses}
            onChange={(e) => setNewCodeUses(e.target.value)}
            className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs font-bold"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#14235C] px-3 py-2 text-xs font-bold text-white"
          >
            Crear
          </button>
          <input
            placeholder="Descripción (ej. Patrocinante Premium)"
            value={newCodeDesc}
            onChange={(e) => setNewCodeDesc(e.target.value)}
            className="col-span-3 rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs"
          />
        </form>

        <ul className="divide-y divide-[#14235C]/10 text-xs">
          {data.courtesyCodes.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between gap-2 py-2.5"
            >
              <div>
                <p className="font-extrabold text-[#14235C]">{c.code}</p>
                <p className="text-[#14235C]/65">
                  Usados: {c.usedCount}/{c.maxUses}
                  {c.description ? ` · ${c.description}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleCourtesy(c.id, c.active)}
                className={`rounded-full px-3 py-1 font-bold ${
                  c.active
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {c.active ? "Activo" : "Inactivo"}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Patrocinantes confirmados */}
      <div className="space-y-4 rounded-[26px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8">
        <h2 className="text-lg font-extrabold text-[#14235C]">
          Logos de patrocinantes confirmados
        </h2>

        <form onSubmit={createSponsor} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Nombre del patrocinante"
              value={sponsorName}
              onChange={(e) => setSponsorName(e.target.value)}
              className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2"
            />
            <select
              value={sponsorTier}
              onChange={(e) =>
                setSponsorTier(
                  e.target.value as "PREMIUM" | "ORO" | "PLATA" | "BRONZE",
                )
              }
              className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 font-bold"
            >
              <option value="PREMIUM">Premium</option>
              <option value="ORO">Oro</option>
              <option value="PLATA">Plata</option>
              <option value="BRONZE">Bronce</option>
            </select>
          </div>
          <input
            placeholder="Sitio web o Instagram (opcional, https://...)"
            value={sponsorWebsite}
            onChange={(e) => setSponsorWebsite(e.target.value)}
            className="w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2"
          />
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            disabled={uploadingLogo}
            className="block w-full text-xs"
          />
          {uploadingLogo && (
            <p className="font-bold text-[#F26A1B]">Subiendo logo...</p>
          )}
          <button
            type="submit"
            disabled={!sponsorLogoUrl || uploadingLogo}
            className="w-full rounded-full bg-[#14235C] py-2.5 font-bold text-white disabled:opacity-50"
          >
            Agregar patrocinante
          </button>
        </form>

        <div className="grid grid-cols-2 gap-3">
          {data.sponsors.map((s) => (
            <div
              key={s.id}
              className="flex flex-col items-center rounded-2xl bg-[#F5F5F7] p-3 text-center"
            >
              <Image
                src={s.logoUrl}
                alt={s.name}
                width={100}
                height={44}
                unoptimized
                className="h-11 w-auto object-contain"
              />
              <p className="mt-2 text-xs font-bold text-[#14235C]">{s.name}</p>
              <button
                type="button"
                onClick={() => deleteSponsor(s.id)}
                className="mt-1 text-[11px] font-bold text-red-600"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Usuarios del comité */}
      <div className="space-y-4 rounded-[26px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8">
        <h2 className="text-lg font-extrabold text-[#14235C]">
          Usuarios del comité ({data.admins.length})
        </h2>

        <form onSubmit={createAdminUser} className="space-y-2.5 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Usuario (ej. maria)"
              value={newAdminUsername}
              onChange={(e) => setNewAdminUsername(e.target.value)}
              className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2"
            />
            <input
              required
              placeholder="Nombre visible"
              value={newAdminName}
              onChange={(e) => setNewAdminName(e.target.value)}
              className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2"
            />
          </div>
          <input
            type="password"
            required
            minLength={8}
            placeholder="Contraseña (mín. 8 caracteres)"
            value={newAdminPassword}
            onChange={(e) => setNewAdminPassword(e.target.value)}
            className="w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2"
          />
          {adminMsg && (
            <p className="font-bold text-[#14235C]">{adminMsg}</p>
          )}
          <button
            type="submit"
            className="w-full rounded-full bg-[#14235C] py-2.5 font-bold text-white"
          >
            Agregar miembro del comité
          </button>
        </form>

        <ul className="divide-y divide-[#14235C]/10 text-xs">
          {data.admins.map((a) => (
            <li key={a.id} className="flex items-center justify-between py-2">
              <span className="font-bold text-[#14235C]">{a.name}</span>
              <span className="text-[#14235C]/65">@{a.username}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
