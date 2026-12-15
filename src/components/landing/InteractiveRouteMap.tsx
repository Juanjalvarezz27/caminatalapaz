"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  HeartPulse,
  ShieldCheck,
} from "lucide-react";

interface RouteStreet {
  index: number;
  num: string;
  name: string;
  context: string;
  hydrationId?: number;
  accentColor: string;
  dotColor: string;
  // Coordenadas sobre el trazado SVG (viewBox 0 0 680 165) y progreso acumulado (0..100).
  x: number;
  y: number;
  progress: number;
}

const STREETS: RouteStreet[] = [
  {
    index: 0,
    num: "01",
    name: "Tres Esquinas",
    context: "SALIDA · 0 KM",
    accentColor: "text-orange-400",
    dotColor: "#F26A1B",
    x: 34,
    y: 126,
    progress: 0,
  },
  {
    index: 1,
    num: "02",
    name: "Av. General Cruz Carrillo",
    context: "TRAMO OFICIAL",
    accentColor: "text-slate-300",
    dotColor: "#F26A1B",
    x: 88,
    y: 120,
    progress: 8,
  },
  {
    index: 2,
    num: "03",
    name: "Av. José Felipe Márquez Cañizales",
    context: "HIDRATACIÓN 1 (~2K)",
    hydrationId: 1,
    accentColor: "text-orange-400",
    dotColor: "#F26A1B",
    x: 138,
    y: 84,
    progress: 17,
  },
  {
    index: 3,
    num: "04",
    name: "Av. Laudelino Mejías",
    context: "TRAMO OFICIAL",
    accentColor: "text-slate-300",
    dotColor: "#F5A623",
    x: 186,
    y: 44,
    progress: 26,
  },
  {
    index: 4,
    num: "05",
    name: "Av. La Paz",
    context: "HIDRATACIÓN 2 (~4K)",
    hydrationId: 2,
    accentColor: "text-amber-300",
    dotColor: "#F5A623",
    x: 248,
    y: 42,
    progress: 35,
  },
  {
    index: 5,
    num: "06",
    name: "Av. Cuatricentenaria",
    context: "HIDRATACIÓN 3 (~6K)",
    hydrationId: 3,
    accentColor: "text-lime-300",
    dotColor: "#84CC16",
    x: 312,
    y: 78,
    progress: 45,
  },
  {
    index: 6,
    num: "07",
    name: "Av. 19 de Abril",
    context: "TRAMO OFICIAL",
    accentColor: "text-slate-300",
    dotColor: "#84CC16",
    x: 364,
    y: 128,
    progress: 56,
  },
  {
    index: 7,
    num: "08",
    name: "Calle Candelaria",
    context: "TRAMO OFICIAL",
    accentColor: "text-slate-300",
    dotColor: "#1FB5D6",
    x: 426,
    y: 132,
    progress: 65,
  },
  {
    index: 8,
    num: "09",
    name: "Plaza de los Mayores",
    context: "TRAMO OFICIAL",
    accentColor: "text-slate-300",
    dotColor: "#1FB5D6",
    x: 482,
    y: 94,
    progress: 74,
  },
  {
    index: 9,
    num: "10",
    name: "Av. Independencia",
    context: "HIDRATACIÓN 4 (~8K)",
    hydrationId: 4,
    accentColor: "text-cyan-300",
    dotColor: "#1FB5D6",
    x: 528,
    y: 42,
    progress: 83,
  },
  {
    index: 10,
    num: "11",
    name: "Av. Medina Angarita",
    context: "TRAMO OFICIAL",
    accentColor: "text-slate-300",
    dotColor: "#22D3EE",
    x: 586,
    y: 38,
    progress: 92,
  },
  {
    index: 11,
    num: "12",
    name: "Parque Dr. José Gregorio Hernández",
    context: "META · 10 KM",
    accentColor: "text-cyan-300",
    dotColor: "#22D3EE",
    x: 646,
    y: 72,
    progress: 100,
  },
];

const HYDRATION_STOPS = [
  {
    id: 1,
    streetIndex: 2,
    km: "~2K",
    title: "Hidratación 1",
    place: "Frente a Farmacia La Plazuela",
    kmColor: "text-orange-400",
    barColor: "bg-orange-500",
    activeBg:
      "bg-gradient-to-r from-orange-500/16 via-orange-500/[0.05] to-transparent",
  },
  {
    id: 2,
    streetIndex: 4,
    km: "~4K",
    title: "Hidratación 2",
    place: "Frente al Parque La Trujillanidad",
    kmColor: "text-amber-300",
    barColor: "bg-amber-400",
    activeBg:
      "bg-gradient-to-r from-amber-400/16 via-amber-400/[0.05] to-transparent",
  },
  {
    id: 3,
    streetIndex: 5,
    km: "~6K",
    title: "Hidratación 3",
    place: "Entrada de La Vega",
    kmColor: "text-lime-300",
    barColor: "bg-lime-400",
    activeBg:
      "bg-gradient-to-r from-lime-400/16 via-lime-400/[0.05] to-transparent",
  },
  {
    id: 4,
    streetIndex: 9,
    km: "~8K",
    title: "Hidratación 4",
    place: "Frente a la Plaza Sucre",
    kmColor: "text-cyan-300",
    barColor: "bg-cyan-400",
    activeBg:
      "bg-gradient-to-r from-cyan-400/16 via-cyan-400/[0.05] to-transparent",
  },
];

const LOGISTICS = [
  {
    title: "Control Vial",
    description:
      "Cierre vial coordinado con el Cuerpo de Policía del Estado Trujillo (CPET), Policía Nacional Bolivariana (PNB) y Tránsito Terrestre.",
    icon: ShieldCheck,
    iconColor: "text-[#1FB5D6]",
  },
  {
    title: "Atención Médica",
    description:
      "Dos ambulancias con paramédicos: una en cola de carrera y otra en la meta.",
    icon: HeartPulse,
    iconColor: "text-[#F26A1B]",
  },
  {
    title: "Recuperación",
    description:
      "Primeros auxilios y fisioterapia en la zona de recuperación.",
    icon: Activity,
    iconColor: "text-[#F5A623]",
  },
];

const ROUTE_SVG_PATH =
  "M 34 126 L 88 120 Q 116 116 138 84 L 186 44 Q 214 34 248 42 Q 286 52 312 78 L 364 128 Q 394 142 426 132 Q 460 120 482 94 L 528 42 Q 556 30 586 38 L 646 72";

export function InteractiveRouteMap() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || isPaused) {
      return;
    }

    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STREETS.length);
    }, 1800);

    return () => clearInterval(timer);
  }, [isPaused]);

  const activeStreet = STREETS[activeStep] ?? STREETS[0];
  const nextStreet =
    activeStep < STREETS.length - 1 ? STREETS[activeStep + 1] : null;
  const activeHydrationId = activeStreet.hydrationId ?? null;
  const sliderPercent = (activeStep / (STREETS.length - 1)) * 100;

  return (
    <>
      {/* Bloque central: 2 columnas con la misma altura */}
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12"
      >
        {/* Columna Izquierda: Mapa GPS Nocturno + Panel Calle Activa + Slider */}
        <div className="flex flex-col lg:col-span-7">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-6">
            {/* Zona 1: Header compacto con controles h-8 */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">
                Calles y avenidas del recorrido oficial
              </p>

              <div className="flex h-8 items-center rounded-lg border border-white/10 bg-white/[0.03] px-1">
                <button
                  type="button"
                  onClick={() =>
                    setActiveStep((prev) => Math.max(0, prev - 1))
                  }
                  disabled={activeStep === 0}
                  aria-label="Tramo anterior"
                  className="inline-flex h-6 w-6 items-center justify-center rounded text-white/75 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[52px] text-center font-mono text-xs font-semibold tabular-nums text-white/80">
                  {activeStreet.num} / 12
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveStep((prev) =>
                      Math.min(STREETS.length - 1, prev + 1),
                    )
                  }
                  disabled={activeStep === STREETS.length - 1}
                  aria-label="Siguiente tramo"
                  className="inline-flex h-6 w-6 items-center justify-center rounded text-white/75 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Zona 2: Canvas del Mapa GPS Nocturno (solo trazado y nodos) */}
                <div className="relative mt-4 flex h-[125px] items-center overflow-hidden rounded-xl border border-white/[0.06] bg-[#060b1e]/80 px-2 sm:h-[175px] sm:px-4">
                  {/* Dot matrix sutil difuminado hacia los bordes */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        "radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)",
                      backgroundSize: "20px 20px",
                      maskImage:
                        "radial-gradient(ellipse at center, black 40%, transparent 100%)",
                      WebkitMaskImage:
                        "radial-gradient(ellipse at center, black 40%, transparent 100%)",
                    }}
                    aria-hidden="true"
                  />

                  {/* Resplandor radial suave detrás del nodo activo */}
                  <div
                    className="pointer-events-none absolute h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-2xl transition-all duration-300"
                    style={{
                      left: `${(activeStreet.x / 680) * 100}%`,
                      top: `${(activeStreet.y / 165) * 100}%`,
                      backgroundColor: activeStreet.dotColor,
                    }}
                    aria-hidden="true"
                  />

                  <svg
                    viewBox="14 20 652 128"
                    className="relative h-full w-full"
                    role="img"
                    aria-label="Mapa urbano interactivo del recorrido 10K"
                  >
                    <defs>
                      <linearGradient
                        id="route-progress-grad"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="0%"
                      >
                        <stop offset="0%" stopColor="#F26A1B" />
                        <stop offset="50%" stopColor="#F5A623" />
                        <stop offset="100%" stopColor="#1FB5D6" />
                      </linearGradient>
                      <filter
                        id="route-neon-glow"
                        x="-20%"
                        y="-20%"
                        width="140%"
                        height="140%"
                      >
                        <feGaussianBlur stdDeviation="2.5" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Trazado base tenue */}
                    <path
                      d={ROUTE_SVG_PATH}
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Tramo recorrido activo con brillo neón */}
                    <path
                      d={ROUTE_SVG_PATH}
                      fill="none"
                      stroke="url(#route-progress-grad)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter="url(#route-neon-glow)"
                      pathLength={100}
                      strokeDasharray={100}
                      strokeDashoffset={100 - activeStreet.progress}
                      className="transition-all duration-300 ease-out"
                    />

                    {/* 12 nodos refinados */}
                    {STREETS.map((street) => {
                      const isActive = street.index === activeStep;
                      const isKey =
                        street.index === 0 ||
                        street.index === 11 ||
                        street.hydrationId != null;

                      return (
                        <g
                          key={street.num}
                          onClick={() => setActiveStep(street.index)}
                          className="cursor-pointer"
                        >
                          {/* Área táctil invisible */}
                          <circle
                            cx={street.x}
                            cy={street.y}
                            r={16}
                            fill="transparent"
                          />

                          {/* Doble aro luminoso del nodo activo */}
                          {isActive && (
                            <>
                              <circle
                                cx={street.x}
                                cy={street.y}
                                r={14}
                                fill={street.dotColor}
                                fillOpacity="0.18"
                              />
                              <circle
                                cx={street.x}
                                cy={street.y}
                                r={9}
                                fill="none"
                                stroke={street.dotColor}
                                strokeWidth="1.5"
                                strokeOpacity="0.85"
                              />
                            </>
                          )}

                          {/* Nodo base */}
                          {isActive ? (
                            <circle
                              cx={street.x}
                              cy={street.y}
                              r={4.5}
                              fill="#FFFFFF"
                            />
                          ) : isKey ? (
                            <circle
                              cx={street.x}
                              cy={street.y}
                              r={4.5}
                              fill="#060b1e"
                              stroke={street.dotColor}
                              strokeWidth="2"
                            />
                          ) : (
                            <circle
                              cx={street.x}
                              cy={street.y}
                              r={3.5}
                              fill="rgba(255,255,255,0.28)"
                            />
                          )}

                          {(isActive || isKey) && (
                            <text
                              x={street.x}
                              y={street.y + (street.y < 65 ? 21 : -15)}
                              textAnchor="middle"
                              fontSize="10"
                              fontWeight="700"
                              fill={
                                isActive
                                  ? "#FFFFFF"
                                  : "rgba(255,255,255,0.58)"
                              }
                            >
                              {street.num}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Zona 3: Panel limpio de la calle activa fuera del mapa */}
                <div className="border-b border-white/[0.07] pb-3 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-bold uppercase tracking-wider ${activeStreet.accentColor}`}
                    >
                      {activeStreet.num} · {activeStreet.context}
                    </span>
                    <span className="text-xs text-slate-400">
                      {nextStreet
                        ? `Siguiente: ${nextStreet.name} →`
                        : "Fin del recorrido oficial · 10 KM"}
                    </span>
                  </div>
                  <h3 className="mt-1 text-xl font-bold tracking-tight text-white">
                    {activeStreet.name}
                  </h3>
                </div>

                {/* Slider + 12 ticks completos */}
                <div className="pt-3.5">
                  <div className="relative flex h-5 items-center">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#F26A1B] via-[#F5A623] to-[#1FB5D6] transition-all duration-150"
                        style={{ width: `${sliderPercent}%` }}
                      />
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={STREETS.length - 1}
                      value={activeStep}
                      onChange={(e) => setActiveStep(Number(e.target.value))}
                      aria-label="Deslizar por los 12 tramos del recorrido"
                      className="route-slider absolute inset-0 h-full w-full"
                    />
                  </div>

                  {/* 12 ticks completos clickeables */}
                  <div className="mt-2.5 flex items-center justify-between px-1">
                    {STREETS.map((street) => {
                      const isActive = street.index === activeStep;
                      const isHydration = street.hydrationId != null;
                      return (
                        <button
                          key={street.num}
                          type="button"
                          onClick={() => setActiveStep(street.index)}
                          title={`${street.num} ${street.name}`}
                          className="flex h-4 w-4 items-center justify-center"
                        >
                          <span
                            className={`rounded-full transition-all ${
                              isActive
                                ? "h-2.5 w-2.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                                : isHydration
                                  ? "h-2 w-2 opacity-90 hover:scale-125"
                                  : "h-1.5 w-1.5 bg-white/20 hover:bg-white/60"
                            }`}
                            style={
                              !isActive && isHydration
                                ? { backgroundColor: street.dotColor }
                                : undefined
                            }
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] font-semibold tracking-wider">
                    <span className="text-orange-400/80">01 · SALIDA</span>
                    <span className="text-cyan-300/80">12 · META</span>
                  </div>
                </div>
          </div>
        </div>

        {/* Columna Derecha: PUNTOS DE HIDRATACIÓN (pulido de estado activo al 100% de ancho) */}
        <div className="flex flex-col lg:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">
                Puntos de hidratación
              </p>
              <div className="mt-2.5 h-0.5 w-full bg-gradient-to-r from-[#F26A1B] via-[#F5A623] to-[#1FB5D6]" />
            </div>

            <div className="mt-3 flex flex-1 flex-col justify-between gap-1.5">
              {HYDRATION_STOPS.map((stop) => {
                const isActive = activeHydrationId === stop.id;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onMouseEnter={() => setActiveStep(stop.streetIndex)}
                    onClick={() => setActiveStep(stop.streetIndex)}
                    className={`relative flex w-full flex-1 items-center gap-4 overflow-hidden rounded-xl px-4 py-3.5 text-left transition-colors duration-200 ${
                      isActive ? stop.activeBg : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <span
                      className={`absolute bottom-2.5 left-0 top-2.5 w-[3px] rounded-full transition-opacity duration-200 ${stop.barColor} ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`w-12 shrink-0 text-xl font-extrabold tabular-nums tracking-tight sm:text-2xl ${stop.kmColor}`}
                    >
                      {stop.km}
                    </span>
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-white">
                        {stop.title}
                      </p>
                      <p className="mt-0.5 text-sm leading-snug text-white/75">
                        {stop.place}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Banda Inferior: Resguardo (sin cambios) */}
      <div className="mt-10 grid grid-cols-1 divide-y divide-white/10 border-b border-t border-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
        {LOGISTICS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="py-6 md:px-6 md:first:pl-0 md:last:pr-0"
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`h-5 w-5 shrink-0 ${item.iconColor}`}
                  aria-hidden="true"
                />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  {item.title}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </>
  );
}
