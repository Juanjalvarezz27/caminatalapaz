import { EVENT_CONFIG } from "@/config/event";
import { AnimatedMetric } from "./AnimatedMetric";
import { RevealOnScroll } from "./RevealOnScroll";

const OBJECTIVES = [
  {
    num: "01",
    title: "Homenaje y paz",
    text: "Homenajear a nuestra patrona con una actividad deportiva que promueve la paz y la convivencia.",
    numColor: "text-cyan-600",
    barColor: "bg-cyan-500",
  },
  {
    num: "02",
    title: "Legado anual",
    text: "Instituir un evento permanente a la altura de esta celebración.",
    numColor: "text-orange-500",
    barColor: "bg-orange-500",
  },
  {
    num: "03",
    title: "Alto nivel",
    text: "Ofrecer una competencia de alto nivel técnico con una premiación significativa.",
    numColor: "text-amber-600",
    barColor: "bg-amber-500",
  },
];

export function AboutAndSpecs() {
  return (
    <>
      {/* 3. La carrera — Coherente en escala, divisores y altura con Ficha técnica */}
      <section
        id="la-carrera"
        className="relative scroll-mt-20 overflow-hidden border-b border-[#0b1636]/10 bg-[#f4f7fb] py-10 sm:py-12"
      >
        {/* Fondo sutil con trazos de pista atlética y lavados suaves de color */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 88% 12%, rgba(31,181,214,0.10) 0%, transparent 45%), radial-gradient(ellipse at 10% 90%, rgba(242,106,27,0.08) 0%, transparent 45%)",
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

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <RevealOnScroll>
            {/* 1. Encabezado */}
            <div className="flex flex-col justify-between gap-3 border-b border-[#0b1636]/10 pb-6 md:flex-row md:items-end">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-orange-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                  La carrera
                </p>
                <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-[#0b1636] lg:text-4xl">
                  Deporte, paz y encuentro en Trujillo
                  <span className="text-orange-500">.</span>
                </h2>
              </div>

              <p className="text-sm text-[#0b1636]/70">
                Organiza:{" "}
                <strong className="font-semibold text-[#0b1636]">
                  {EVENT_CONFIG.organizer}
                </strong>
              </p>
            </div>

            {/* 2. Descripción en 2 columnas equilibradas */}
            <div className="grid grid-cols-1 items-start gap-6 border-b border-[#0b1636]/10 py-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6">
                <p className="text-base font-semibold leading-relaxed text-[#0b1636] lg:text-lg">
                  Competencia atlética de calle que promueve el deporte, la salud
                  integral, la recreación y la integración de la comunidad
                  deportiva, las instituciones y el sector empresarial del
                  municipio Trujillo.
                </p>
              </div>
              <div className="lg:col-span-6">
                <p className="text-sm leading-relaxed text-[#0b1636]/70 lg:text-[15px]">
                  Se celebra en el marco del{" "}
                  <strong className="font-semibold text-[#0b1636]">
                    Mes de Nuestra Señora de la Paz
                  </strong>
                  , patrona de Trujillo, y espera reunir atletas de la localidad y
                  de estados y municipios vecinos, junto a familiares y amigos.
                </p>
              </div>
            </div>
          </RevealOnScroll>

          {/* 3. Objetivos del evento con divisores verticales y acento interactivo */}
          <RevealOnScroll delayMs={100}>
            <div className="mb-5 flex items-center justify-between pt-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0b1636]/50">
                Objetivos del evento
              </p>
              <div
                className="h-[2px] w-16 rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-cyan-500"
                aria-hidden="true"
              />
            </div>

            <div className="grid grid-cols-1 gap-y-6 divide-[#0b1636]/10 md:grid-cols-3 md:divide-x">
              {OBJECTIVES.map((item) => (
                <div
                  key={item.num}
                  className="group rounded-xl py-2 transition-colors duration-200 hover:bg-white/60 md:px-7 first:md:pl-0 last:md:pr-0"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-xs font-bold uppercase tracking-widest ${item.numColor}`}
                    >
                      {item.num}
                    </span>
                    <span
                      className={`h-[2px] w-6 rounded-full transition-all duration-300 group-hover:w-12 ${item.barColor}`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[#0b1636]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#0b1636]/70">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 4. Ficha técnica: cifras monumentales con fondo deportivo sutil */}
      <section className="relative overflow-hidden bg-[#E6ECF5] py-10 sm:py-12">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 12% 18%, rgba(242,106,27,0.08) 0%, transparent 45%), radial-gradient(ellipse at 90% 85%, rgba(31,181,214,0.10) 0%, transparent 45%)",
          }}
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute -left-16 bottom-0 h-full w-[520px] opacity-[0.12]"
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
            stroke="#14235C"
            strokeWidth="2"
          />
          <path
            d="M 0 330 C 160 235, 285 130, 420 0"
            stroke="#1FB5D6"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0e7c96]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0e7c96]" />
                Ficha técnica
              </p>
              <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#14235C] sm:text-4xl">
                Especificaciones de la prueba
              </h2>
            </div>
            <p className="text-sm font-semibold text-[#14235C]/65">
              {EVENT_CONFIG.dateDisplay} · {EVENT_CONFIG.startTimeDisplay}
            </p>
          </div>

          {/* Cifras grandes sin bordes ni tarjetas con micro-interacción */}
          <RevealOnScroll className="mt-10 grid grid-cols-2 gap-y-8 border-y border-[#14235C]/12 py-8 lg:grid-cols-4 lg:gap-x-8">
            <div className="group pr-4">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#14235C]/55">
                  Distancia oficial
                </p>
                <span className="h-[2px] w-4 rounded-full bg-[#14235C]/30 transition-all duration-300 group-hover:w-8 group-hover:bg-[#F26A1B]" />
              </div>
              <p className="mt-2 text-5xl font-extrabold tracking-tight text-[#14235C] sm:text-6xl">
                <AnimatedMetric target={10} />
                <span className="text-[#F26A1B]">K</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#14235C]/75">
                Carrera de calle sobre asfalto
              </p>
            </div>

            <div className="group pr-4 lg:border-l lg:border-[#14235C]/12 lg:pl-8">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F26A1B]">
                  Cupo estimado
                </p>
                <span className="h-[2px] w-4 rounded-full bg-[#F26A1B]/50 transition-all duration-300 group-hover:w-8 group-hover:bg-[#F26A1B]" />
              </div>
              <p className="mt-2 text-5xl font-extrabold tabular-nums tracking-tight text-[#14235C] sm:text-6xl">
                <AnimatedMetric target={500} />
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#14235C]/75">
                Participantes máximo
              </p>
            </div>

            <div className="group pr-4 lg:border-l lg:border-[#14235C]/12 lg:pl-8">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#9a6204]">
                  Tiempo límite
                </p>
                <span className="h-[2px] w-4 rounded-full bg-[#F5A623]/60 transition-all duration-300 group-hover:w-8 group-hover:bg-[#F5A623]" />
              </div>
              <p className="mt-2 text-5xl font-extrabold tabular-nums tracking-tight text-[#14235C] sm:text-6xl">
                1<span className="text-3xl sm:text-4xl">h</span>45
                <span className="text-3xl sm:text-4xl">m</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#14235C]/75">
                {EVENT_CONFIG.timeLimit}
              </p>
            </div>

            <div className="group lg:border-l lg:border-[#14235C]/12 lg:pl-8">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0e7c96]">
                  Cronometraje
                </p>
                <span className="h-[2px] w-4 rounded-full bg-[#1FB5D6]/60 transition-all duration-300 group-hover:w-8 group-hover:bg-[#1FB5D6]" />
              </div>
              <p className="mt-2 whitespace-nowrap text-2xl font-extrabold leading-tight tracking-tight text-[#14235C] sm:text-3xl xl:text-4xl">
                Chip / Manual
              </p>
              <p className="mt-2 text-sm font-medium text-[#14235C]/75">
                Con jueces federados
              </p>
            </div>
          </RevealOnScroll>

          {/* Franja lineal Salida -> Llegada */}
          <RevealOnScroll
            delayMs={100}
            className="mt-8 grid items-center gap-4 md:grid-cols-12"
          >
            <div className="md:col-span-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#F26A1B]">
                Salida · {EVENT_CONFIG.startTimeDisplay}
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#14235C]">
                Tres Esquinas
              </p>
            </div>

            <div className="flex items-center gap-3 md:col-span-3">
              <span className="h-3 w-3 shrink-0 rounded-full bg-[#F26A1B]" />
              <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-[#F26A1B] via-[#F5A623] to-[#1FB5D6]" />
              <span className="h-3 w-3 shrink-0 rounded-full bg-[#1FB5D6]" />
            </div>

            <div className="md:col-span-5 md:text-right">
              <p className="text-xs font-bold uppercase tracking-widest text-[#0e7c96]">
                Llegada
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#14235C]">
                Parque Dr. José Gregorio Hernández
              </p>
              <p className="text-sm font-medium text-[#14235C]/70">
                Frente al Hotel Country
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
