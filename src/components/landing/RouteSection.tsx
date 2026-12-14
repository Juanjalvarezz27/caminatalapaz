import { EVENT_CONFIG } from "@/config/event";

export function RouteSection() {
  const stops = EVENT_CONFIG.routeStops;

  return (
    <section
      id="ruta"
      className="scroll-mt-20 bg-[radial-gradient(ellipse_at_bottom_left,_#1c3580_0%,_#14235C_55%,_#0b153a_100%)] py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1FB5D6]">
              Recorrido · 10 km
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Trazado urbano, hidratación y resguardo
            </h2>
          </div>
          <p className="text-sm font-medium text-white/70">
            Tres Esquinas → Parque Dr. José Gregorio Hernández
          </p>
        </div>

        {/* Fila superior en 2 columnas: Ruta oficial e Hidratación */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="rounded-[28px] border border-white/15 bg-white/8 p-6 backdrop-blur-md sm:p-8 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white">
                Ruta oficial
              </h3>
              <span className="text-xs font-bold uppercase tracking-wider text-[#1FB5D6]">
                {stops.length} tramos
              </span>
            </div>

            <ol className="relative mt-6 space-y-3.5 border-l-2 border-white/15 pl-6">
              {stops.map((stop, index) => {
                const isStart = index === 0;
                const isFinish = index === stops.length - 1;
                return (
                  <li key={stop} className="relative flex items-center gap-3">
                    <span
                      className={`absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-[#14235C] ${
                        isStart
                          ? "bg-[#F26A1B]"
                          : isFinish
                            ? "bg-[#1FB5D6]"
                            : "bg-white/40"
                      }`}
                    />
                    <div className="min-w-0">
                      {isStart && (
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#F26A1B]">
                          Salida · 7:00 a. m.
                        </p>
                      )}
                      {isFinish && (
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1FB5D6]">
                          Meta · 10 km
                        </p>
                      )}
                      <p
                        className={`text-sm leading-snug ${
                          isStart || isFinish
                            ? "font-extrabold text-white"
                            : "font-medium text-white/85"
                        }`}
                      >
                        {stop}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="rounded-[28px] bg-white p-6 text-[#14235C] shadow-xl sm:p-8 lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0e7c96]">
              Hidratación (aprox. cada 2 km)
            </p>
            <h3 className="mt-1.5 text-xl font-extrabold text-[#14235C] sm:text-2xl">
              5 puntos en ruta
            </h3>

            <ol className="relative mt-6 space-y-5 border-l-2 border-[#1FB5D6]/35 pl-6">
              {EVENT_CONFIG.hydrationPoints.map((point) => {
                const isGoal = point.step === 5;
                return (
                  <li key={point.step} className="relative">
                    <span
                      className={`absolute -left-[33px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold text-white shadow-sm ${
                        isGoal ? "bg-[#F26A1B]" : "bg-[#1FB5D6]"
                      }`}
                    >
                      {point.step}
                    </span>
                    <p
                      className={`text-xs font-bold uppercase tracking-wider ${
                        isGoal ? "text-[#F26A1B]" : "text-[#0e7c96]"
                      }`}
                    >
                      {point.title}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#14235C] sm:text-base">
                      {point.place}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Fila inferior a ancho completo: Seguridad y salud */}
        <div className="mt-6 rounded-[28px] border border-white/15 bg-[#0b153a]/80 p-6 backdrop-blur-md sm:p-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F5A623]">
                Seguridad y salud
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
                Cobertura en todo el circuito
              </h3>
            </div>
          </div>

          <div className="mt-6 grid gap-6 border-t border-white/10 pt-6 sm:grid-cols-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1FB5D6]">
                Control vial
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-white/85">
                Cierre vial coordinado con Policía Municipal y Tránsito
                Terrestre.
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#F26A1B]">
                Atención médica
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-white/85">
                Dos ambulancias con paramédicos: una en cola de carrera y otra
                en la meta.
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#F5A623]">
                Recuperación
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-white/85">
                Primeros auxilios y fisioterapia en la zona de recuperación.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
