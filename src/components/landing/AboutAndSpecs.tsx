import { EVENT_CONFIG } from "@/config/event";

const OBJECTIVES = [
  {
    text: "Homenajear a nuestra patrona con una actividad deportiva que promueve la paz y la convivencia.",
    barColor: "bg-[#1FB5D6]",
  },
  {
    text: "Instituir un evento permanente a la altura de esta celebración.",
    barColor: "bg-[#F26A1B]",
  },
  {
    text: "Ofrecer una competencia de alto nivel técnico con una premiación significativa.",
    barColor: "bg-[#F5A623]",
  },
];

export function AboutAndSpecs() {
  return (
    <>
      {/* 3. La carrera */}
      <section
        id="la-carrera"
        className="scroll-mt-20 border-b border-[#14235C]/10 bg-[linear-gradient(135deg,#F3F6FB_0%,#EDF2F8_55%,#E6F4F8_100%)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F26A1B]">
                La carrera
              </p>
              <h2 className="mt-3 text-3xl font-extrabold leading-[1.12] tracking-tight text-[#14235C] sm:text-4xl lg:text-[44px]">
                Deporte, paz y encuentro en Trujillo.
              </h2>
              <p className="mt-5 text-sm font-semibold text-[#14235C]/65">
                Organiza:{" "}
                <span className="text-[#14235C]">{EVENT_CONFIG.organizer}</span>
              </p>
            </div>

            <div className="lg:col-span-7">
              <p className="text-base leading-relaxed text-[#14235C]/85 sm:text-xl sm:leading-relaxed">
                Competencia atlética de calle que promueve el deporte, la salud
                integral, la recreación y la integración de la comunidad
                deportiva, las instituciones y el sector empresarial del
                municipio Trujillo. Se celebra en el marco del Mes de Nuestra
                Señora de la Paz, patrona de Trujillo, y espera reunir atletas
                de la localidad y de estados y municipios vecinos, junto a
                familiares y amigos.
              </p>
            </div>
          </div>

          {/* Tres objetivos en grilla editorial limpia */}
          <div className="mt-14 border-t border-[#14235C]/10 pt-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#14235C]/50">
              Objetivos del evento
            </p>
            <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3">
              {OBJECTIVES.map((item) => (
                <div key={item.text} className="space-y-3">
                  <div className={`h-1.5 w-12 rounded-full ${item.barColor}`} />
                  <p className="text-base font-semibold leading-relaxed text-[#14235C] sm:text-lg">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Ficha técnica */}
      <section className="bg-[#E6ECF5] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0e7c96]">
                Ficha técnica
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#14235C] sm:text-4xl">
                Especificaciones de la prueba
              </h2>
            </div>
            <p className="text-sm font-semibold text-[#14235C]/65">
              {EVENT_CONFIG.dateDisplay} · {EVENT_CONFIG.startTimeDisplay}
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-[28px] bg-white shadow-sm ring-1 ring-[#14235C]/8">
            {/* Franja superior Salida -> Llegada */}
            <div className="bg-[#14235C] px-6 py-8 text-white sm:px-10 sm:py-10">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#F26A1B]">
                    Salida
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Tres Esquinas
                  </p>
                </div>

                <div className="flex items-center gap-3 md:col-span-4">
                  <span className="h-3 w-3 shrink-0 rounded-full bg-[#F26A1B]" />
                  <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-[#F26A1B] via-[#F5A623] to-[#1FB5D6]" />
                  <span className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                    10 km asfalto
                  </span>
                  <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-[#1FB5D6] to-[#1FB5D6]/40" />
                  <span className="h-3 w-3 shrink-0 rounded-full bg-[#1FB5D6]" />
                </div>

                <div className="md:col-span-4 md:text-right">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#1FB5D6]">
                    Llegada
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Parque Dr. José Gregorio Hernández
                  </p>
                  <p className="mt-1 text-sm text-white/75">
                    Frente al Hotel Country
                  </p>
                </div>
              </div>
            </div>

            {/* Especificaciones en grilla limpia con divisores */}
            <div className="grid grid-cols-1 divide-y divide-[#14235C]/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              <div className="p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-wider text-[#14235C]/55">
                  Distancia y superficie
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#14235C]">
                  10 km
                </p>
                <p className="mt-1 text-sm font-medium text-[#14235C]/75">
                  Carrera de calle sobre asfalto
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F26A1B]">
                  Cupo estimado
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#14235C]">
                  500
                </p>
                <p className="mt-1 text-sm font-medium text-[#14235C]/75">
                  Participantes máximo
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0e7c96]">
                  Cronometraje
                </p>
                <p className="mt-2 text-xl font-extrabold leading-snug text-[#14235C]">
                  Chip electrónico / manual
                </p>
                <p className="mt-1 text-sm font-medium text-[#14235C]/75">
                  Con jueces federados
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-wider text-[#9a6204]">
                  Tiempo límite
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#14235C]">
                  1h 45m
                </p>
                <p className="mt-1 text-sm font-medium text-[#14235C]/75">
                  {EVENT_CONFIG.timeLimit}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
