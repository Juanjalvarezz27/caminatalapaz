"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DeliveryTab } from "./DeliveryTab";
import { DorsalsTab } from "./DorsalsTab";
import { RegistrationsTab } from "./RegistrationsTab";
import { SettingsTab } from "./SettingsTab";
import { SummaryTab } from "./SummaryTab";
import type { DashboardData } from "./types";

type AdminTab = "summary" | "registrations" | "dorsals" | "delivery" | "settings";

const TABS: { id: AdminTab; label: string }[] = [
  { id: "summary", label: "Resumen" },
  { id: "registrations", label: "Registrados" },
  { id: "dorsals", label: "Dorsales" },
  { id: "delivery", label: "Entrega de kits" },
  { id: "settings", label: "Configuración" },
];

export function AdminDashboard({
  currentUser,
}: {
  currentUser: { name: string; username: string };
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("summary");
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = (await res.json()) as DashboardData & { error?: string };
      if (!res.ok) {
        setError(json.error ?? "No se pudieron cargar los datos.");
        return;
      }
      setError(null);
      setData(json);
    } catch {
      setError("Sin conexión con el servidor.");
    }
  }, [router]);

  useEffect(() => {
    const initial = setTimeout(() => {
      void loadDashboard();
    }, 0);

    // Sincronización automática cada 4s (especialmente útil para Entrega de kits).
    const interval = setInterval(() => {
      void loadDashboard();
    }, 4000);

    return () => {
      clearTimeout(initial);
      clearInterval(interval);
    };
  }, [loadDashboard]);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <header className="sticky top-0 z-40 border-b border-[#14235C]/10 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="relative h-9 w-9 overflow-hidden rounded-xl border border-[#14235C]/10 bg-white p-0.5"
            >
              <Image
                src="/Logo.jpeg"
                alt="10K Trujillo"
                fill
                sizes="36px"
                className="object-contain"
              />
            </Link>
            <div>
              <p className="text-sm font-extrabold text-[#14235C]">
                Panel Comité 10K
              </p>
              <p className="text-[11px] font-medium text-[#14235C]/65">
                {currentUser.name} (@{currentUser.username})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-[#14235C]/20 px-4 py-1.5 text-xs font-bold text-[#14235C] hover:bg-[#14235C] hover:text-white"
          >
            Salir
          </button>
        </div>

        {/* Navegación por pestañas */}
        <div className="mx-auto max-w-7xl overflow-x-auto px-4 pb-3 sm:px-6">
          <div className="inline-flex gap-1.5 rounded-full bg-[#14235C]/8 p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
                  activeTab === t.id
                    ? "bg-[#14235C] text-white shadow-sm"
                    : "text-[#14235C]/75 hover:text-[#14235C]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {error && (
          <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            {error}
          </div>
        )}

        {!data ? (
          <div className="rounded-[26px] bg-white p-10 text-center text-sm font-semibold text-[#14235C]/60">
            Cargando datos del panel...
          </div>
        ) : (
          <>
            {activeTab === "summary" && <SummaryTab summary={data.summary} />}
            {activeTab === "registrations" && (
              <RegistrationsTab
                registrations={data.registrations}
                onRefresh={loadDashboard}
              />
            )}
            {activeTab === "dorsals" && (
              <DorsalsTab
                registrations={data.registrations}
                onRefresh={loadDashboard}
              />
            )}
            {activeTab === "delivery" && (
              <DeliveryTab
                registrations={data.registrations}
                onRefresh={loadDashboard}
              />
            )}
            {activeTab === "settings" && (
              <SettingsTab
                settings={data.settings}
                courtesyCodes={data.courtesyCodes}
                sponsors={data.sponsors}
                admins={data.admins}
                onRefresh={loadDashboard}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
