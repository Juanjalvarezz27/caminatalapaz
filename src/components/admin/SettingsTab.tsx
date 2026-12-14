"use client";

import { useState } from "react";
import Image from "next/image";
import { useUploadThing } from "@/lib/uploadthing";
import type {
  AdminCourtesyCode,
  AdminSettings,
  AdminSponsor,
  AdminUserItem,
} from "./types";

export function SettingsTab({
  settings,
  courtesyCodes,
  sponsors,
  admins,
  onRefresh,
}: {
  settings: AdminSettings;
  courtesyCodes: AdminCourtesyCode[];
  sponsors: AdminSponsor[];
  admins: AdminUserItem[];
  onRefresh: () => Promise<void>;
}) {
  const [form, setForm] = useState(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);

  // Códigos de cortesía
  const [newCode, setNewCode] = useState("");
  const [newCodeDesc, setNewCodeDesc] = useState("");
  const [newCodeUses, setNewCodeUses] = useState("1");

  // Patrocinantes
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorTier, setSponsorTier] = useState<AdminSponsor["tier"]>("PREMIUM");
  const [sponsorWebsite, setSponsorWebsite] = useState("");
  const [sponsorLogoUrl, setSponsorLogoUrl] = useState("");
  const [sponsorLogoKey, setSponsorLogoKey] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Usuarios del comité
  const [adminUsername, setAdminUsername] = useState("");
  const [adminName, setAdminName] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminMsg, setAdminMsg] = useState<string | null>(null);

  const { startUpload } = useUploadThing("sponsorLogoUploader");

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          bcvRate: Number(form.bcvRate),
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSettingsMsg(json.error ?? "No se pudo guardar.");
        return;
      }
      await onRefresh();
      setSettingsMsg("Configuración guardada correctamente.");
    } finally {
      setSavingSettings(false);
    }
  }

  async function createCode(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/courtesy-codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCode,
        description: newCodeDesc,
        maxUses: Number(newCodeUses),
      }),
    });
    if (res.ok) {
      setNewCode("");
      setNewCodeDesc("");
      setNewCodeUses("1");
      await onRefresh();
    }
  }

  async function toggleCode(id: string, active: boolean) {
    await fetch(`/api/admin/courtesy-codes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active }),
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

  async function addSponsor(e: React.FormEvent) {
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
    await fetch(`/api/admin/sponsors/${id}`, { method: "DELETE" });
    await onRefresh();
  }

  async function addAdminUser(e: React.FormEvent) {
    e.preventDefault();
    setAdminMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: adminUsername,
        name: adminName,
        password: adminPassword,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setAdminMsg(json.error ?? "No se pudo crear el usuario.");
      return;
    }
    setAdminUsername("");
    setAdminName("");
    setAdminPassword("");
    setAdminMsg("Usuario del comité creado.");
    await onRefresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Tasa BCV, Pago Móvil e Inscripciones */}
      <form
        onSubmit={saveSettings}
        className="space-y-4 rounded-[26px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8"
      >
        <h3 className="text-base font-extrabold text-[#14235C]">
          Tasa BCV, Pago Móvil y estado
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase text-[#14235C]/65">
              Tasa BCV (Bs/USD)
            </label>
            <input
              type="number"
              step="0.0001"
              required
              value={form.bcvRate}
              onChange={(e) =>
                setForm((p) => ({ ...p, bcvRate: Number(e.target.value) }))
              }
              className="mt-1 w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#14235C]/65">
              Fecha de tasa
            </label>
            <input
              type="date"
              required
              value={form.bcvRateDate}
              onChange={(e) =>
                setForm((p) => ({ ...p, bcvRateDate: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm font-semibold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[#14235C]/65">
            Banco (Pago Móvil)
          </label>
          <input
            required
            value={form.paymentBank}
            onChange={(e) =>
              setForm((p) => ({ ...p, paymentBank: e.target.value }))
            }
            className="mt-1 w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase text-[#14235C]/65">
              Teléfono
            </label>
            <input
              required
              value={form.paymentPhone}
              onChange={(e) =>
                setForm((p) => ({ ...p, paymentPhone: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#14235C]/65">
              Cédula / RIF
            </label>
            <input
              required
              value={form.paymentIdNumber}
              onChange={(e) =>
                setForm((p) => ({ ...p, paymentIdNumber: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-3 rounded-2xl bg-[#F5F5F7] p-3 text-sm font-bold text-[#14235C]">
          <input
            type="checkbox"
            checked={form.registrationsOpen}
            onChange={(e) =>
              setForm((p) => ({ ...p, registrationsOpen: e.target.checked }))
            }
            className="h-4 w-4 accent-[#F26A1B]"
          />
          Inscripciones públicas abiertas
        </label>

        {settingsMsg && (
          <p className="text-xs font-bold text-emerald-700">{settingsMsg}</p>
        )}

        <button
          type="submit"
          disabled={savingSettings}
          className="rounded-full bg-[#14235C] px-6 py-2.5 text-xs font-bold text-white"
        >
          {savingSettings ? "Guardando..." : "Guardar configuración"}
        </button>
      </form>

      {/* Códigos de cortesía */}
      <div className="space-y-4 rounded-[26px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8">
        <h3 className="text-base font-extrabold text-[#14235C]">
          Códigos de cortesía
        </h3>

        <form onSubmit={createCode} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            required
            placeholder="Código (ej. PREM-01)"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value.toUpperCase())}
            className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs font-bold uppercase"
          />
          <input
            placeholder="Nota (ej. Patrocinante)"
            value={newCodeDesc}
            onChange={(e) => setNewCodeDesc(e.target.value)}
            className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              max={100}
              value={newCodeUses}
              onChange={(e) => setNewCodeUses(e.target.value)}
              className="w-16 rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-2 py-2 text-xs font-bold"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#F26A1B] px-3 py-2 text-xs font-bold text-white"
            >
              Crear
            </button>
          </div>
        </form>

        <div className="max-h-56 space-y-2 overflow-y-auto">
          {courtesyCodes.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs"
            >
              <div>
                <p className="font-extrabold text-[#14235C]">{c.code}</p>
                <p className="text-[11px] text-[#14235C]/65">
                  Usos: {c.usedCount}/{c.maxUses}{" "}
                  {c.description ? `· ${c.description}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleCode(c.id, !c.active)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  c.active
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {c.active ? "Activo" : "Inactivo"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Patrocinantes confirmados */}
      <div className="space-y-4 rounded-[26px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8">
        <h3 className="text-base font-extrabold text-[#14235C]">
          Logos de patrocinantes confirmados
        </h3>

        <form onSubmit={addSponsor} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Nombre del patrocinante"
              value={sponsorName}
              onChange={(e) => setSponsorName(e.target.value)}
              className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs"
            />
            <select
              value={sponsorTier}
              onChange={(e) =>
                setSponsorTier(e.target.value as AdminSponsor["tier"])
              }
              className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs font-bold"
            >
              <option value="PREMIUM">Premium</option>
              <option value="ORO">Oro</option>
              <option value="PLATA">Plata</option>
              <option value="BRONZE">Bronce</option>
            </select>
          </div>
          <input
            type="url"
            placeholder="Sitio web o Instagram (opcional)"
            value={sponsorWebsite}
            onChange={(e) => setSponsorWebsite(e.target.value)}
            className="w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs"
          />
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="block w-full text-xs"
          />
          {uploadingLogo && (
            <p className="text-xs font-bold text-[#F26A1B]">Subiendo logo...</p>
          )}
          <button
            type="submit"
            disabled={!sponsorLogoUrl || uploadingLogo}
            className="rounded-full bg-[#14235C] px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            Agregar patrocinante
          </button>
        </form>

        <div className="grid grid-cols-2 gap-3">
          {sponsors.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-2 rounded-2xl bg-[#F5F5F7] p-3"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Image
                  src={s.logoUrl}
                  alt={s.name}
                  width={40}
                  height={40}
                  unoptimized
                  className="h-9 w-9 rounded-lg bg-white object-contain p-1"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#14235C]">
                    {s.name}
                  </p>
                  <p className="text-[10px] font-semibold text-[#14235C]/60">
                    {s.tier}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteSponsor(s.id)}
                className="text-xs font-bold text-red-600"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Usuarios del comité */}
      <div className="space-y-4 rounded-[26px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8">
        <h3 className="text-base font-extrabold text-[#14235C]">
          Usuarios del comité ({admins.length})
        </h3>
        <form onSubmit={addAdminUser} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Usuario (ej. jlinares)"
              value={adminUsername}
              onChange={(e) => setAdminUsername(e.target.value)}
              className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Nombre completo"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs"
            />
          </div>
          <input
            required
            type="password"
            minLength={8}
            placeholder="Contraseña (mín. 8 caracteres)"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            className="w-full rounded-xl border border-[#14235C]/15 bg-[#F5F5F7] px-3 py-2 text-xs"
          />
          {adminMsg && (
            <p className="text-xs font-bold text-[#14235C]">{adminMsg}</p>
          )}
          <button
            type="submit"
            className="rounded-full bg-[#14235C] px-5 py-2 text-xs font-bold text-white"
          >
            Crear usuario
          </button>
        </form>

        <ul className="space-y-1.5 text-xs">
          {admins.map((a) => (
            <li
              key={a.id}
              className="flex items-center justify-between rounded-xl bg-[#F5F5F7] px-3 py-2"
            >
              <span className="font-bold text-[#14235C]">{a.name}</span>
              <span className="text-[#14235C]/65">@{a.username}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
