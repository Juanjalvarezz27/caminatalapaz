import Image from "next/image";
import { InscribirmeTrigger } from "@/components/registration/InscribirmeTrigger";
import { EVENT_CONFIG } from "@/config/event";
import { Countdown } from "./Countdown";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_#1f3a8a_0%,_#14235C_52%,_#0b153a_100%)] pb-12 pt-10 text-white sm:pb-16 sm:pt-14">
      {/* Relieve topográfico andino y cintas de velocidad inspiradas en el logo */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-[#F26A1B]/18 blur-[110px]" />
        <div className="absolute right-0 top-0 h-[440px] w-[440px] rounded-full bg-[#1FB5D6]/20 blur-[120px]" />
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 720"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="ribbon-turquoise" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1FB5D6" stopOpacity="0" />
              <stop offset="45%" stopColor="#1FB5D6" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1FB5D6" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="ribbon-orange" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F26A1B" stopOpacity="0.05" />
              <stop offset="50%" stopColor="#F26A1B" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#F5A623" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {/* Silueta sutil de montañas andinas trujillanas */}
          <path
            d="M0 720 L0 560 L190 480 L380 545 L620 420 L860 520 L1110 390 L1320 475 L1440 430 L1440 720 Z"
            fill="#08102e"
            fillOpacity="0.45"
          />
          <path
            d="M0 720 L0 615 L260 555 L480 610 L740 505 L990 585 L1240 495 L1440 555 L1440 720 Z"
            fill="#060c24"
            fillOpacity="0.55"
          />

          {/* Curvas topográficas sutiles */}
          <path
            d="M-60 440 Q 320 350, 720 415 T 1500 320"
            stroke="#1FB5D6"
            strokeOpacity="0.12"
            strokeWidth="1.5"
          />
          <path
            d="M-60 490 Q 340 395, 740 460 T 1500 370"
            stroke="#1FB5D6"
            strokeOpacity="0.09"
            strokeWidth="1.5"
          />

          {/* Cintas de velocidad */}
          <path
            d="M-120 620 C 320 560, 680 310, 1520 80"
            stroke="url(#ribbon-turquoise)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M-80 675 C 360 600, 740 355, 1540 135"
            stroke="url(#ribbon-orange)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M140 735 C 520 630, 890 410, 1560 220"
            stroke="url(#ribbon-turquoise)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="animate-hero-in relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-7">
            <h1 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[56px]">
              {EVENT_CONFIG.name}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
              Mes de Nuestra Señora de la Paz · {EVENT_CONFIG.organizer}.
            </p>

            <div className="mt-7 w-full max-w-lg">
              <Countdown />
            </div>

            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <InscribirmeTrigger className="inline-flex items-center justify-center rounded-full bg-[#F26A1B] px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-[#F26A1B]/35 transition-transform hover:bg-[#dc5b11] active:scale-95">
                Inscribirme
              </InscribirmeTrigger>
              <a
                href="#ruta"
                className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20 active:scale-95"
              >
                Ver recorrido
              </a>
            </div>
          </div>

          <div className="order-1 flex flex-col items-center lg:order-2 lg:col-span-5 lg:items-end">
            <div className="animate-logo-float relative w-full max-w-[230px] sm:max-w-[320px] lg:max-w-[400px]">
              {/* Halo luminoso y aro cinético giratorio */}
              <div
                className="absolute -inset-4 rounded-full bg-gradient-to-tr from-[#F26A1B]/35 via-[#1FB5D6]/30 to-[#F5A623]/20 blur-xl"
                aria-hidden="true"
              />
              <div
                className="animate-orbit-slow absolute -inset-2 rounded-full border-2 border-dashed border-[#1FB5D6]/45"
                aria-hidden="true"
              />
              {/* Caja interna del 68% centrada para inscribir todo el logo dentro del círculo sin recortes */}
              <div className="relative flex aspect-square w-full items-center justify-center rounded-full bg-white shadow-2xl shadow-black/40 ring-4 ring-white/25 transition-transform duration-300 hover:scale-[1.03]">
                <div className="relative h-[68%] w-[68%] -translate-y-[2%]">
                  <Image
                    src="/Logo.jpeg"
                    alt={`Logo oficial ${EVENT_CONFIG.name}`}
                    fill
                    sizes="(max-width: 768px) 60vw, 280px"
                    className="object-contain"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Datos destacados */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-[22px] border border-white/15 bg-white/10 px-4 py-4 backdrop-blur-md sm:px-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1FB5D6] sm:text-xs">
              Domingo 31 ene 2027
            </p>
            <p className="mt-1 text-lg font-extrabold text-white sm:text-2xl">
              Salida {EVENT_CONFIG.startTimeDisplay}
            </p>
          </div>
          <div className="rounded-[22px] border border-white/15 bg-white/10 px-4 py-4 backdrop-blur-md sm:px-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1FB5D6] sm:text-xs">
              Distancia oficial
            </p>
            <p className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
              10 km
            </p>
          </div>
          <div className="rounded-[22px] border border-white/15 bg-white/10 px-4 py-4 backdrop-blur-md sm:px-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F5A623] sm:text-xs">
              Convocatoria
            </p>
            <p className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
              +500 atletas
            </p>
          </div>
          <div className="rounded-[22px] border border-white/15 bg-white/10 px-4 py-4 backdrop-blur-md sm:px-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F26A1B] sm:text-xs">
              Inscripción
            </p>
            <p className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
              $2 <span className="text-sm font-semibold text-white/80 sm:text-base">(tasa BCV)</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
