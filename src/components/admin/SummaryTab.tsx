"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Award,
  DollarSign,
  Download,
  FileText,
  Lock,
  PackageCheck,
  TrendingUp,
  Unlock,
  Users,
} from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { formatDorsal } from "@/lib/domain";
import { openPrintableDorsalList } from "@/lib/printable-list";
import type {
  AdminRegistration,
  AdminSettings,
  DashboardData,
} from "./types";

function RatioBar({
  value,
  total,
  colorClass,
}: {
  value: number;
  total: number;
  colorClass: string;
}) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#14235C]/8">
      <div
        className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function formatShortDay(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  const months = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  const monthLabel = months[Number(month) - 1] ?? month;
  return `${Number(day)} ${monthLabel}`;
}

export function SummaryTab({
  summary,
  registrations,
  settings,
  onRefresh,
}: {
  summary: DashboardData["summary"];
  registrations: AdminRegistration[];
  settings: AdminSettings;
  onRefresh: () => Promise<void>;
}) {
  const [togglingOpen, setTogglingOpen] = useState(false);

  const deliveryPct =
    summary.activeTotal > 0
      ? Math.min(100, Math.round((summary.delivered / summary.activeTotal) * 100))
      : 0;
  const categoryTotal =
    summary.byCategory.LIBRE_MASCULINO +
    summary.byCategory.LIBRE_FEMENINO +
    summary.byCategory.ADULTOS_MAYORES;
  const sexTotal = summary.bySex.MASCULINO + summary.bySex.FEMENINO;

  const {
    nextFreeDorsal,
    totalUsd,
    totalVes,
    dailySeries,
    todayCount,
  } = useMemo(() => {
    const used = new Set<number>();
    let usd = 0;
    let ves = 0;
    const byDay = new Map<string, number>();

    for (const r of registrations) {
      if (r.dorsal != null) {
        used.add(r.dorsal);
      }
      if (r.status !== "CANCELLED" && r.status !== "REJECTED") {
        usd += r.amountUsd;
        ves += r.amountVes ?? 0;

        const dayKey = r.createdAt.slice(0, 10);
        byDay.set(dayKey, (byDay.get(dayKey) ?? 0) + 1);
      }
    }

    let nextDorsal = 0;
    while (used.has(nextDorsal)) {
      nextDorsal += 1;
    }

    // Construye los últimos 7 días calendario hasta hoy (o la última fecha registrada).
    const today = new Date();
    const todayIso = today.toISOString().slice(0, 10);
    const days: { date: string; label: string; count: number }[] = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - offset);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        date: iso,
        label: formatShortDay(iso),
        count: byDay.get(iso) ?? 0,
      });
    }

    return {
      nextFreeDorsal: nextDorsal,
      totalUsd: usd,
      totalVes: ves,
      dailySeries: days,
      todayCount: byDay.get(todayIso) ?? 0,
    };
  }, [registrations]);

  function handlePrintList() {
    openPrintableDorsalList(registrations, "Listado Oficial por Dorsal");
  }

  async function toggleRegistrationsOpen() {
    setTogglingOpen(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationsOpen: !settings.registrationsOpen,
        }),
      });
      if (res.ok) {
        await onRefresh();
      }
    } finally {
      setTogglingOpen(false);
    }
  }

  const feeVes = (EVENT_CONFIG.entryFeeUsd * settings.bcvRate).toFixed(2);

  // Datos para el Donut SVG de categorías
  const donutSegments = useMemo(() => {
    const items = [
      {
        label: "Libre Masculino",
        value: summary.byCategory.LIBRE_MASCULINO,
        color: "#14235C",
        dotClass: "bg-[#14235C]",
      },
      {
        label: "Libre Femenino",
        value: summary.byCategory.LIBRE_FEMENINO,
        color: "#1FB5D6",
        dotClass: "bg-[#1FB5D6]",
      },
      {
        label: "Adultos Mayores (51+)",
        value: summary.byCategory.ADULTOS_MAYORES,
        color: "#F5A623",
        dotClass: "bg-[#F5A623]",
      },
    ];
    const radius = 44;
    const circumference = 2 * Math.PI * radius;
    let offsetAcc = 0;

    return items.map((item) => {
      const ratio = categoryTotal > 0 ? item.value / categoryTotal : 0;
      const dash = ratio * circumference;
      const pct = categoryTotal > 0 ? Math.round(ratio * 100) : 0;
      const segment = {
        ...item,
        pct,
        dashArray: `${dash} ${circumference}`,
        dashOffset: -offsetAcc,
      };
      offsetAcc += dash;
      return segment;
    });
  }, [summary.byCategory, categoryTotal]);

  const maxDailyCount = Math.max(1, ...dailySeries.map((d) => d.count));

  return (
    <div className="space-y-5">
      {/* KPIs principales */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0d1942] via-[#14235C] to-[#193078] p-6 text-white shadow-lg shadow-[#14235C]/15">
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1FB5D6]">
              Inscritos activos
            </p>
            <Users className="h-4 w-4 text-[#1FB5D6]" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <p className="text-4xl font-extrabold tabular-nums">
                {summary.activeTotal}
              </p>
              <span className="text-xs font-semibold text-white/65">
                atletas
              </span>
            </div>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1FB5D6] tabular-nums">
              Próx: {formatDorsal(nextFreeDorsal)}
            </span>
          </div>
          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-white/75">
              <span>
                Kits entregados ({summary.delivered}/{summary.activeTotal})
              </span>
              <span className="tabular-nums text-[#1FB5D6]">{deliveryPct}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F26A1B] to-[#1FB5D6] transition-all duration-500"
                style={{ width: `${deliveryPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#14235C]/10 bg-white p-6 shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#14235C]/60">
              Tasa BCV vigente
            </p>
            <TrendingUp
              className="h-4 w-4 text-[#1FB5D6]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-[#14235C]">
            Bs. {settings.bcvRate.toFixed(2)}
          </p>
          <p className="mt-2 text-xs font-medium text-[#14235C]/65">
            Inscripción (${EVENT_CONFIG.entryFeeUsd}):{" "}
            <strong className="text-[#14235C]">Bs. {feeVes}</strong> ·{" "}
            {settings.bcvRateDate}
          </p>
        </div>

        <div className="rounded-3xl border border-emerald-500/20 bg-white p-6 shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">
              Total declarado
            </p>
            <DollarSign
              className="h-4 w-4 text-emerald-600"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-emerald-700">
            Bs. {totalVes.toFixed(2)}
          </p>
          <p className="mt-2 text-xs font-medium text-[#14235C]/65">
            Equiv. ${totalUsd.toFixed(0)} USD · Anulados:{" "}
            <strong className="tabular-nums">
              {summary.rejected + summary.cancelled}
            </strong>
          </p>
        </div>

        <div
          className={`rounded-3xl border bg-white p-6 shadow-[0_2px_12px_rgba(11,22,54,0.04)] ${
            settings.registrationsOpen
              ? "border-emerald-500/25"
              : "border-red-300"
          }`}
        >
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#14235C]/60">
              Inscripciones web
            </p>
            {settings.registrationsOpen ? (
              <Unlock className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4 text-red-600" aria-hidden="true" />
            )}
          </div>
          <p
            className={`mt-3 text-2xl font-extrabold ${
              settings.registrationsOpen ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {settings.registrationsOpen ? "Abiertas" : "Cerradas"}
          </p>
          <button
            type="button"
            disabled={togglingOpen}
            onClick={toggleRegistrationsOpen}
            className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition disabled:opacity-60 ${
              settings.registrationsOpen
                ? "bg-red-50 text-red-700 hover:bg-red-100"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {togglingOpen
              ? "Actualizando..."
              : settings.registrationsOpen
                ? "Cerrar inscripciones"
                : "Abrir inscripciones"}
          </button>
        </div>
      </div>

      {/* Gráficos principales */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Gráfico de barras: Inscripciones últimos 7 días */}
        <div className="rounded-3xl border border-[#14235C]/10 bg-white p-6 shadow-[0_2px_12px_rgba(11,22,54,0.04)] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#14235C]/8 pb-4">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#14235C]">
                Ritmo de inscripciones (últimos 7 días)
              </h3>
              <p className="mt-0.5 text-xs text-[#14235C]/60">
                Registros activos por fecha de ingreso
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1FB5D6]/12 px-3 py-1 text-xs font-bold text-[#0e7c96]">
                <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                Hoy: <span className="tabular-nums">{todayCount}</span>
              </span>
            </div>
          </div>

          <div className="mt-6 grid h-48 grid-cols-7 items-end gap-1.5 sm:gap-4">
            {dailySeries.map((day, idx) => {
              const heightPct =
                day.count > 0
                  ? Math.max(16, Math.round((day.count / maxDailyCount) * 100))
                  : 6;
              const isToday = idx === dailySeries.length - 1;
              return (
                <div
                  key={day.date}
                  className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
                >
                  <span
                    className={`text-xs font-extrabold tabular-nums ${
                      day.count > 0 ? "text-[#14235C]" : "text-[#14235C]/30"
                    }`}
                  >
                    {day.count}
                  </span>
                  <div className="flex h-32 w-full items-end justify-center rounded-xl bg-[#f4f7fb] p-1 sm:rounded-2xl">
                    <div
                      className={`w-full rounded-lg transition-all duration-500 sm:rounded-xl ${
                        day.count === 0
                          ? "bg-[#14235C]/10"
                          : isToday
                            ? "bg-gradient-to-t from-[#F26A1B] to-[#F5A623] shadow-sm shadow-[#F26A1B]/30"
                            : "bg-gradient-to-t from-[#14235C] to-[#1FB5D6]"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`whitespace-nowrap text-[10px] font-semibold sm:text-[11px] ${
                      isToday ? "text-[#F26A1B]" : "text-[#14235C]/60"
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gráfico Donut: Distribución por categoría */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#14235C]/10 bg-white p-6 shadow-[0_2px_12px_rgba(11,22,54,0.04)] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#14235C]/8 pb-4">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#14235C]">
                Distribución por categoría
              </h3>
              <p className="mt-0.5 text-xs text-[#14235C]/60">
                Participación actual sobre atletas activos
              </p>
            </div>
            <Award className="h-4 w-4 text-[#F5A623]" aria-hidden="true" />
          </div>

          <div className="my-auto flex flex-col items-center gap-6 py-4 sm:flex-row">
            <div className="relative h-36 w-36 shrink-0">
              <svg
                viewBox="0 0 120 120"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#eef2f8"
                  strokeWidth="16"
                />
                {categoryTotal > 0 &&
                  donutSegments.map((seg) => (
                    <circle
                      key={seg.label}
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="16"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      strokeLinecap="butt"
                    />
                  ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold tabular-nums text-[#14235C]">
                  {categoryTotal}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#14235C]/55">
                  Activos
                </span>
              </div>
            </div>

            <div className="w-full space-y-3">
              {donutSegments.map((seg) => (
                <div
                  key={seg.label}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${seg.dotClass}`}
                    />
                    <span className="font-semibold text-[#14235C]/80">
                      {seg.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="font-extrabold text-[#14235C]">
                      {seg.value}
                    </span>
                    <span className="w-9 text-right text-[11px] font-semibold text-[#14235C]/50">
                      {seg.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fila inferior: Por sexo + Logística y exportación */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#14235C]/10 bg-white p-6 shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
          <div className="flex items-center justify-between border-b border-[#14235C]/8 pb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#14235C]">
              Distribución por sexo
            </h3>
            <Users className="h-4 w-4 text-[#1FB5D6]" aria-hidden="true" />
          </div>

          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <div className="flex items-center justify-between">
                <dt className="font-medium text-[#14235C]/80">Masculino</dt>
                <dd className="font-extrabold tabular-nums text-[#14235C]">
                  {summary.bySex.MASCULINO}
                </dd>
              </div>
              <RatioBar
                value={summary.bySex.MASCULINO}
                total={sexTotal}
                colorClass="bg-[#14235C]"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <dt className="font-medium text-[#14235C]/80">Femenino</dt>
                <dd className="font-extrabold tabular-nums text-[#14235C]">
                  {summary.bySex.FEMENINO}
                </dd>
              </div>
              <RatioBar
                value={summary.bySex.FEMENINO}
                total={sexTotal}
                colorClass="bg-[#F26A1B]"
              />
            </div>
          </dl>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[#14235C]/10 bg-white p-6 shadow-[0_2px_12px_rgba(11,22,54,0.04)]">
          <div>
            <div className="flex items-center justify-between border-b border-[#14235C]/8 pb-3">
              <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#14235C]">
                Logística de entrega y exportación
              </h3>
              <PackageCheck
                className="h-4 w-4 text-emerald-600"
                aria-hidden="true"
              />
            </div>

            <div className="mt-4 flex items-center justify-between text-xs font-semibold">
              <span className="text-emerald-700">
                Entregados:{" "}
                <strong className="tabular-nums">{summary.delivered}</strong>
              </span>
              <span className="text-[#F26A1B]">
                Por entregar:{" "}
                <strong className="tabular-nums">
                  {summary.undeliveredAssigned}
                </strong>
              </span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-orange-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-500"
                style={{ width: `${deliveryPct}%` }}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[#14235C]/8 pt-4 sm:flex sm:flex-wrap">
            <a
              href="/api/admin/export"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F26A1B] px-3 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#dc5b11] sm:px-4 sm:py-2 sm:text-xs"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Excel / CSV</span>
            </a>
            <button
              type="button"
              onClick={handlePrintList}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#14235C]/10 px-3 py-2.5 text-[11px] font-bold text-[#14235C] transition hover:bg-[#14235C] hover:text-white sm:px-4 sm:py-2 sm:text-xs"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Descargar PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
