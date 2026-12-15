"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  Users,
} from "lucide-react";
import { DorsalsTab } from "./DorsalsTab";
import { RegistrationsTab } from "./RegistrationsTab";
import { SummaryTab } from "./SummaryTab";
import type { DashboardData } from "./types";

type AdminTab = "summary" | "registrations" | "dorsals";

const TABS: {
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "summary", label: "Resumen", icon: LayoutDashboard },
  { id: "registrations", label: "Registrados", icon: Users },
  { id: "dorsals", label: "Dorsales y entrega", icon: PackageCheck },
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

    // Polling adaptable: 12s en Dorsales y entrega, 30s en Resumen/Registrados, pausado en segundo plano.
    const intervalMs = activeTab === "dorsals" ? 12_000 : 30_000;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadDashboard();
      }
    }, intervalMs);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void loadDashboard();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearTimeout(initial);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [loadDashboard, activeTab]);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f4f7fb] text-[#0b1636]">
      {/* Fondo sutil coherente con la web: trazos de pista atlética y lavados de color */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 88% 12%, rgba(31,181,214,0.12) 0%, transparent 45%), radial-gradient(ellipse at 10% 90%, rgba(242,106,27,0.09) 0%, transparent 45%)",
        }}
        aria-hidden="true"
      />
      <svg
        className="pointer-events-none fixed -right-16 top-12 h-[540px] w-[620px] opacity-[0.14]"
        style={{
          maskImage:
            "radial-gradient(ellipse at 85% 35%, black 20%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 85% 35%, black 20%, transparent 72%)",
        }}
        viewBox="0 0 520 420"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 40 420 C 120 260, 260 150, 520 40"
          stroke="#0b1636"
          strokeWidth="2"
        />
        <path
          d="M 110 420 C 190 275, 320 175, 520 85"
          stroke="#0b1636"
          strokeWidth="2"
        />
        <path
          d="M 180 420 C 255 290, 375 200, 520 130"
          stroke="#F26A1B"
          strokeWidth="3"
        />
      </svg>

      {/* Header deportivo oscuro compacto */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b153a] text-white shadow-lg shadow-[#0b153a]/15">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#F26A1B] via-[#F5A623] to-[#1FB5D6]" />
        <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-white p-0.5 shadow-sm transition-transform hover:scale-105"
            >
              <Image
                src="/Logo.jpeg"
                alt="10K Trujillo"
                fill
                sizes="40px"
                className="object-contain"
              />
            </Link>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight text-white sm:text-base">
                Panel Comité 10K
              </p>
              <p className="truncate text-[11px] font-medium text-white/65">
                {currentUser.name} · @{currentUser.username}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/"
              aria-label="Ver sitio público"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-white/85 transition hover:bg-white/10 hover:text-white sm:gap-1.5 sm:px-3.5 sm:text-xs"
            >
              <span>Sitio</span>
              <ExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:border-[#F26A1B] hover:bg-[#F26A1B] sm:gap-1.5 sm:px-3.5 sm:text-xs"
            >
              <LogOut className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-8 lg:px-10">
        {/* Navegación por pestañas fuera del header */}
        <div className="mb-6">
          <nav className="grid w-full grid-cols-3 gap-1 rounded-2xl border border-[#14235C]/10 bg-white p-1.5 shadow-[0_2px_12px_rgba(11,22,54,0.04)] sm:inline-flex sm:w-auto sm:gap-1.5">
            {TABS.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-center text-[11px] font-bold leading-tight transition sm:flex-row sm:justify-start sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs ${
                    isActive
                      ? "bg-[#14235C] text-white shadow-sm"
                      : "text-[#14235C]/70 hover:bg-[#f4f7fb] hover:text-[#14235C]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5 ${isActive ? "text-[#1FB5D6]" : ""}`}
                    aria-hidden="true"
                  />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700 shadow-xs">
            {error}
          </div>
        )}

        {!data ? (
          <div className="rounded-3xl border border-[#14235C]/10 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#14235C]/15 border-t-[#F26A1B]" />
            <p className="mt-3 text-sm font-semibold text-[#14235C]/70">
              Cargando datos del panel...
            </p>
          </div>
        ) : (
          <>
            {activeTab === "summary" && (
              <SummaryTab
                summary={data.summary}
                registrations={data.registrations}
                settings={data.settings}
                onRefresh={loadDashboard}
              />
            )}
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
          </>
        )}
      </main>
    </div>
  );
}
