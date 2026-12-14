import { Suspense } from "react";
import Link from "next/link";
import { EVENT_CONFIG } from "@/config/event";
import { LiveBcvPrice } from "./LiveBcvPrice";

const AWARD_CARDS = [
  {
    title: "Absoluto Masculino",
    eligibility: "Libre Masculino · 15 años en adelante",
    first: "$800",
    second: "$400",
    third: "$150",
    dark: false,
  },
  {
    title: "Absoluto Femenino",
    eligibility: "Libre Femenino · 15 años en adelante",
    first: "$800",
    second: "$400",
    third: "$150",
    dark: false,
  },
  {
    title: "Adultos Mayores (51+)",
    eligibility: "51 años en adelante",
    first: "$300",
    second: "$100",
    third: "$50",
    dark: true,
  },
];

const KIT_ITEMS = [
  "Medalla de participación",
  "Número de dorsal",
  "Bolso deportivo",
  "Bandana",
];

export function AwardsAndKit() {
  return (
    <>
      {/* 6 y 7 combinados: Categorías, premios + Inscripción y kit */}
      <section
        id="premios"
        className="scroll-mt-20 bg-[linear-gradient(135deg,#F3F6FB_0%,#EDF2F8_60%,#FDF5E8_100%)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9a6204]">
                Categorías y premios
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#14235C] sm:text-4xl">
                Premiación oficial en metálico y trofeos
              </h2>
            </div>
            <p className="text-sm font-medium text-[#14235C]/70">
              Medalla de participación para todos los que crucen la meta
            </p>
          </div>

          {/* 3 tarjetas de podio por categoría */}
          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {AWARD_CARDS.map((card) => (
              <div
                key={card.title}
                className={`flex flex-col justify-between rounded-[28px] p-6 shadow-sm sm:p-7 ${
                  card.dark
                    ? "bg-[#14235C] text-white shadow-lg shadow-[#14235C]/15"
                    : "bg-white text-[#14235C] ring-1 ring-[#14235C]/8"
                }`}
              >
                <div>
                  <p
                    className={`text-xs font-semibold ${
                      card.dark ? "text-[#1FB5D6]" : "text-[#0e7c96]"
                    }`}
                  >
                    {card.eligibility}
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
                    {card.title}
                  </h3>

                  <div
                    className={`mt-6 flex items-center justify-between rounded-[20px] px-5 py-4 ${
                      card.dark
                        ? "bg-white/10 ring-1 ring-[#F5A623]/40"
                        : "bg-[#FFF9EB] ring-1 ring-[#F5A623]/40"
                    }`}
                  >
                    <div>
                      <p
                        className={`text-[11px] font-bold uppercase tracking-wider ${
                          card.dark ? "text-[#F5A623]" : "text-[#9a6204]"
                        }`}
                      >
                        1.º lugar
                      </p>
                      <p
                        className={`text-xs ${
                          card.dark ? "text-white/75" : "text-[#14235C]/65"
                        }`}
                      >
                        Premio + trofeo
                      </p>
                    </div>
                    <span
                      className={`text-3xl font-extrabold tabular-nums tracking-tight ${
                        card.dark ? "text-[#F5A623]" : "text-[#14235C]"
                      }`}
                    >
                      {card.first}
                    </span>
                  </div>

                  <div
                    className={`mt-4 grid grid-cols-2 divide-x rounded-[18px] py-3 ${
                      card.dark
                        ? "divide-white/15 bg-white/6"
                        : "divide-[#14235C]/10 bg-[#F5F5F7]"
                    }`}
                  >
                    <div className="px-4 text-center">
                      <p
                        className={`text-[11px] font-bold uppercase tracking-wider ${
                          card.dark ? "text-white/65" : "text-[#14235C]/55"
                        }`}
                      >
                        2.º lugar
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums">
                        {card.second}
                      </p>
                    </div>
                    <div className="px-4 text-center">
                      <p
                        className={`text-[11px] font-bold uppercase tracking-wider ${
                          card.dark ? "text-[#1FB5D6]" : "text-[#0e7c96]"
                        }`}
                      >
                        3.º lugar
                      </p>
                      <p className="mt-1 text-xl font-extrabold tabular-nums">
                        {card.third}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-[20px] border border-[#14235C]/10 bg-white/80 px-5 py-3.5 text-sm font-medium text-[#14235C]/80 backdrop-blur-sm">
            Cada premio incluye trofeo y obsequios de patrocinadores. Todos los
            que crucen la meta reciben medalla de participación.
          </div>

          {/* Bloque integrado de Inscripción y kit con precio BCV en vivo */}
          <div className="mt-10 overflow-hidden rounded-[28px] bg-[#14235C] p-7 text-white shadow-xl sm:p-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F5A623]">
                  Inscripción y kit
                </p>
                <h3 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  $2 a tasa BCV
                </h3>

                <Suspense
                  fallback={
                    <p className="mt-2 text-xs text-white/65">
                      Consultando tasa BCV vigente...
                    </p>
                  }
                >
                  <LiveBcvPrice />
                </Suspense>

                <p className="mt-3 text-sm text-white/80 sm:text-base">
                  Incluye etapa de preventa.
                </p>

                <div className="mt-5 rounded-[20px] border border-white/15 bg-white/10 p-4 text-sm leading-relaxed text-white/90">
                  <strong className="text-[#1FB5D6]">Entrega del kit:</strong>{" "}
                  día del evento, de 6:00 a 7:00 a. m., en la salida.
                </div>

                <div className="mt-6">
                  <Link
                    href="/inscripcion"
                    className="inline-flex items-center justify-center rounded-full bg-[#F26A1B] px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-[#F26A1B]/30 transition-transform hover:bg-[#dc5b11] active:scale-95"
                  >
                    Asegurar mi cupo
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <p className="text-xs font-bold uppercase tracking-widest text-white/65">
                  Tu kit incluye
                </p>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {KIT_ITEMS.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 rounded-[20px] border border-white/15 bg-white/10 px-4 py-4 text-sm font-semibold text-white backdrop-blur-sm"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1FB5D6] text-xs font-extrabold text-[#14235C]">
                        ✓
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Horario del día */}
      <section id="horario" className="scroll-mt-20 bg-[#E6ECF5] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0e7c96]">
                Horario del día
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#14235C] sm:text-4xl">
                Programa del {EVENT_CONFIG.dateDisplay}
              </h2>
            </div>
            <p className="text-sm font-semibold text-[#14235C]/65">
              De 5:30 a. m. a 10:00 a. m.
            </p>
          </div>

          {/* Grilla 4x2 unificada con divisores finos estilo iOS */}
          <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-[28px] bg-[#14235C]/12 shadow-sm ring-1 ring-[#14235C]/10 sm:grid-cols-2 lg:grid-cols-4">
            {EVENT_CONFIG.schedule.map((slot) => {
              const isRaceStart = slot.time === "7:00 a. m.";
              const isAwards = slot.time === "9:30 a. m.";
              return (
                <div
                  key={slot.time}
                  className={`flex flex-col justify-between p-6 transition-colors ${
                    isRaceStart
                      ? "bg-[#FFF5EE]"
                      : isAwards
                        ? "bg-[#FFFBF2]"
                        : "bg-white hover:bg-[#F8FAFD]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        isRaceStart
                          ? "bg-[#F26A1B]"
                          : isAwards
                            ? "bg-[#F5A623]"
                            : "bg-[#1FB5D6]"
                      }`}
                    />
                    <span
                      className={`text-xl font-extrabold tabular-nums tracking-tight ${
                        isRaceStart
                          ? "text-[#F26A1B]"
                          : isAwards
                            ? "text-[#9a6204]"
                            : "text-[#14235C]"
                      }`}
                    >
                      {slot.time}
                    </span>
                  </div>

                  <p
                    className={`mt-4 text-sm leading-relaxed ${
                      isRaceStart
                        ? "font-bold text-[#14235C]"
                        : "font-medium text-[#14235C]/80"
                    }`}
                  >
                    {slot.activity}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
