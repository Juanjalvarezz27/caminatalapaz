"use client";

import type { DashboardData } from "./types";

export function SummaryTab({ summary }: { summary: DashboardData["summary"] }) {
  const occupancyPct = Math.min(
    100,
    Math.round((summary.activeTotal / summary.maxCapacity) * 100),
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-[24px] bg-[#14235C] p-5 text-white">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1FB5D6]">
            Inscritos activos
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums">
            {summary.activeTotal}
          </p>
          <p className="mt-1 text-xs text-white/75">
            de {summary.maxCapacity} cupos ({occupancyPct}%)
          </p>
        </div>

        <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-[#14235C]/8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#14235C]/60">
            Cupos libres
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-[#14235C]">
            {summary.remainingSpots}
          </p>
          <p className="mt-1 text-xs text-[#14235C]/60">
            Rechazos/anulaciones liberan cupo
          </p>
        </div>

        <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-[#14235C]/8">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Pagos aprobados
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-emerald-700">
            {summary.approved}
          </p>
          <p className="mt-1 text-xs text-[#14235C]/60">
            Con dorsal asignado
          </p>
        </div>

        <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-[#14235C]/8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F26A1B]">
            Por verificar
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-[#F26A1B]">
            {summary.pending}
          </p>
          <p className="mt-1 text-xs text-[#14235C]/60">
            Pendientes de revisión
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[24px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#14235C]">
            Por categoría
          </h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[#14235C]/75">Libre Masculino</dt>
              <dd className="font-extrabold tabular-nums text-[#14235C]">
                {summary.byCategory.LIBRE_MASCULINO}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#14235C]/75">Libre Femenino</dt>
              <dd className="font-extrabold tabular-nums text-[#14235C]">
                {summary.byCategory.LIBRE_FEMENINO}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#14235C]/75">Adultos Mayores (51+)</dt>
              <dd className="font-extrabold tabular-nums text-[#14235C]">
                {summary.byCategory.ADULTOS_MAYORES}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[24px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#14235C]">
            Por sexo
          </h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[#14235C]/75">Masculino</dt>
              <dd className="font-extrabold tabular-nums text-[#14235C]">
                {summary.bySex.MASCULINO}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#14235C]/75">Femenino</dt>
              <dd className="font-extrabold tabular-nums text-[#14235C]">
                {summary.bySex.FEMENINO}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[24px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#14235C]">
            Entrega de kits
          </h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-emerald-700 font-semibold">Entregados</dt>
              <dd className="font-extrabold tabular-nums text-emerald-700">
                {summary.delivered}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#F26A1B] font-semibold">Por entregar</dt>
              <dd className="font-extrabold tabular-nums text-[#F26A1B]">
                {summary.undeliveredAssigned}
              </dd>
            </div>
            <div className="flex items-center justify-between text-xs text-[#14235C]/60">
              <dt>Rechazados / Anulados</dt>
              <dd className="font-bold tabular-nums">
                {summary.rejected + summary.cancelled}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
