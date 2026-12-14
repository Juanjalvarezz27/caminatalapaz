import { InteractiveRouteMap } from "./InteractiveRouteMap";
import { RevealOnScroll } from "./RevealOnScroll";

export function RouteSection() {
  return (
    <section
      id="ruta"
      className="relative scroll-mt-20 overflow-hidden bg-[#0b153a] py-10 text-white sm:py-14"
    >
      {/* Fondo con lavados radiales suaves y trazos curvos de pista sobre azul marino */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 12% 15%, rgba(242,106,27,0.12) 0%, transparent 45%), radial-gradient(ellipse at 88% 85%, rgba(31,181,214,0.14) 0%, transparent 45%)",
        }}
        aria-hidden="true"
      />
      <svg
        className="pointer-events-none absolute -right-16 top-0 h-full w-[560px] opacity-[0.14]"
        style={{
          maskImage:
            "radial-gradient(ellipse at 90% 35%, black 15%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 90% 35%, black 15%, transparent 72%)",
        }}
        viewBox="0 0 560 460"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 40 460 C 130 290, 280 170, 560 40"
          stroke="#1FB5D6"
          strokeWidth="2"
        />
        <path
          d="M 115 460 C 205 305, 340 195, 560 90"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <path
          d="M 190 460 C 275 320, 400 220, 560 140"
          stroke="#F26A1B"
          strokeWidth="2.5"
        />
      </svg>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1FB5D6]">
            RECORRIDO OFICIAL · 10 KM
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px]">
            Trazado urbano, hidratación y resguardo
          </h2>
        </div>

        <RevealOnScroll>
          <InteractiveRouteMap />
        </RevealOnScroll>
      </div>
    </section>
  );
}
