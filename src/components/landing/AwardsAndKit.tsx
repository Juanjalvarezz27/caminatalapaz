import { Suspense } from "react";
import { InscribirmeTrigger } from "@/components/registration/InscribirmeTrigger";
import { EVENT_CONFIG } from "@/config/event";
import { LiveBcvPrice } from "./LiveBcvPrice";
import { RevealOnScroll } from "./RevealOnScroll";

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
      {/* 6. Categorías y premios */}
      <section
        id="premios"
        className="relative scroll-mt-20 overflow-hidden bg-[#F1F4FA] py-10 sm:py-12"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 88% 18%, rgba(245,166,35,0.14) 0%, transparent 48%), radial-gradient(ellipse at 12% 85%, rgba(31,181,214,0.08) 0%, transparent 45%)",
          }}
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute -right-16 top-0 h-full w-[520px] opacity-[0.12]"
          style={{
            maskImage:
              "radial-gradient(ellipse at 90% 35%, black 15%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 90% 35%, black 15%, transparent 72%)",
          }}
          viewBox="0 0 520 420"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 40 420 C 120 260, 260 150, 520 40"
            stroke="#14235C"
            strokeWidth="2"
          />
          <path
            d="M 115 420 C 195 275, 325 175, 520 90"
            stroke="#F5A623"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9a6204]">
                Categorías y premios
              </p>
              <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#14235C] sm:text-4xl">
                Premiación oficial en metálico y trofeos
              </h2>
            </div>
            <p className="text-sm font-medium text-[#14235C]/70">
              Medalla de participación para todos los que crucen la meta
            </p>
          </div>

          <RevealOnScroll className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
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
                    className={`mt-5 flex items-center justify-between rounded-[20px] px-5 py-4 ${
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
          </RevealOnScroll>

          <p className="mt-5 text-center text-sm font-medium text-[#14235C]/75">
            Cada premio incluye trofeo y obsequios de patrocinadores. Todos los
            que crucen la meta reciben medalla de participación. Al final de la
            premiación habrá premios sorpresa mediante rifas para los corredores
            que no logren podio y crucen la meta.
          </p>
        </div>
      </section>

      {/* 7. Inscripción y kit: banda a ancho completo en naranja deportivo */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F26A1B] via-[#e45b0d] to-[#c94705] py-10 text-white sm:py-12">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 15% 20%, rgba(245,166,35,0.22) 0%, transparent 45%), radial-gradient(ellipse at 88% 85%, rgba(20,35,92,0.22) 0%, transparent 45%)",
          }}
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute -left-12 bottom-0 h-full w-[520px] opacity-[0.16]"
          style={{
            maskImage:
              "radial-gradient(ellipse at 10% 75%, black 15%, transparent 68%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 10% 75%, black 15%, transparent 68%)",
          }}
          viewBox="0 0 520 420"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 0 380 C 180 280, 310 170, 480 0"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <path
            d="M 0 325 C 160 230, 285 125, 420 0"
            stroke="#14235C"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <RevealOnScroll className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#14235C]">
                Inscripción y kit oficial
              </p>
              <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                $2 a tasa BCV
              </h2>

              <Suspense
                fallback={
                  <p className="mt-2 text-xs font-medium text-white/80">
                    Consultando tasa BCV vigente...
                  </p>
                }
              >
                <LiveBcvPrice />
              </Suspense>

              <p className="mt-4 text-sm font-medium text-white/90 sm:text-base">
                Incluye etapa de preventa. Entrega del kit el sábado 30 de enero
                de 2027, a las 5:00 p. m., en el Hotel Country del Municipio
                Trujillo.
              </p>

              <div className="mt-7">
                <InscribirmeTrigger className="inline-flex items-center justify-center rounded-full bg-[#14235C] px-8 py-4 text-base font-bold text-white shadow-xl shadow-[#14235C]/25 transition-transform hover:bg-[#1c307a] active:scale-95">
                  Asegurar mi cupo →
                </InscribirmeTrigger>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-white/80">
                Tu kit de corredor incluye
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {KIT_ITEMS.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-4 text-sm font-bold text-white backdrop-blur-sm ring-1 ring-white/25"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-extrabold text-white shadow-sm">
                      ✓
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 8. Horario del día */}
      <section
        id="horario"
        className="relative scroll-mt-20 overflow-hidden bg-[#E6ECF5] py-10 sm:py-12"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 85% 20%, rgba(31,181,214,0.10) 0%, transparent 45%), radial-gradient(ellipse at 15% 85%, rgba(242,106,27,0.07) 0%, transparent 45%)",
          }}
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute -right-16 top-0 h-full w-[520px] opacity-[0.12]"
          style={{
            maskImage:
              "radial-gradient(ellipse at 90% 35%, black 15%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 90% 35%, black 15%, transparent 72%)",
          }}
          viewBox="0 0 520 420"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 40 420 C 120 260, 260 150, 520 40"
            stroke="#14235C"
            strokeWidth="2"
          />
          <path
            d="M 115 420 C 195 275, 325 175, 520 90"
            stroke="#1FB5D6"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0e7c96]">
                Horario del día
              </p>
              <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#14235C] sm:text-4xl">
                Programa del {EVENT_CONFIG.dateDisplay}
              </h2>
            </div>
            <p className="text-sm font-semibold text-[#14235C]/65">
              De 5:30 a. m. a 10:00 a. m.
            </p>
          </div>

          {/* Tablero 4x2 unificado con barra superior degradada y jerarquía editorial */}
          <RevealOnScroll className="mt-7 overflow-hidden rounded-[24px] border border-[#14235C]/12 bg-white shadow-[0_8px_30px_rgba(20,35,92,0.06)]">
            <div className="h-[3px] w-full bg-gradient-to-r from-[#1FB5D6] via-[#F26A1B] to-[#F5A623]" />
            <div className="grid grid-cols-1 gap-px bg-[#14235C]/10 sm:grid-cols-2 lg:grid-cols-4">
              {EVENT_CONFIG.schedule.map((slot, index) => {
                const isRaceStart = slot.time === "7:00 a. m.";
                const isAwards = slot.time === "9:30 a. m.";
                return (
                  <div
                    key={slot.time}
                    className={`group flex flex-col justify-between p-6 transition-colors duration-200 ${
                      isRaceStart
                        ? "bg-gradient-to-br from-[#FFF3EA] to-white"
                        : isAwards
                          ? "bg-gradient-to-br from-[#FFF9EA] to-white"
                          : "bg-white hover:bg-[#F7F9FD]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-2xl font-extrabold tabular-nums tracking-tight ${
                          isRaceStart
                            ? "text-[#F26A1B]"
                            : isAwards
                              ? "text-[#9a6204]"
                              : "text-[#14235C]"
                        }`}
                      >
                        {slot.time}
                      </span>
                      <span
                        className={`font-mono text-[11px] font-bold uppercase tracking-wider ${
                          isRaceStart
                            ? "text-[#F26A1B]"
                            : isAwards
                              ? "text-[#9a6204]"
                              : "text-[#14235C]/30"
                        }`}
                      >
                        {isRaceStart
                          ? "Salida"
                          : isAwards
                            ? "Premios"
                            : `0${index + 1}`}
                      </span>
                    </div>

                    <p
                      className={`mt-3 text-sm leading-relaxed ${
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
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
