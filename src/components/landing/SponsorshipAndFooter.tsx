import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Code2, MessageCircle } from "lucide-react";
import { InscribirmeTrigger } from "@/components/registration/InscribirmeTrigger";
import { EVENT_CONFIG } from "@/config/event";
import { RevealOnScroll } from "./RevealOnScroll";

const SECONDARY_TIERS = EVENT_CONFIG.sponsorshipTiers.slice(1);
const PREMIUM_TIER = EVENT_CONFIG.sponsorshipTiers[0];

const SECONDARY_STYLES = {
  orange: {
    topLine: "from-[#F26A1B] to-[#F5A623]",
    tierText: "text-[#F26A1B]",
    checkColor: "text-[#F26A1B]",
    button:
      "bg-[#14235C] text-white hover:bg-[#1e337f]",
  },
  turquoise: {
    topLine: "from-[#1FB5D6] to-[#0e7c96]",
    tierText: "text-[#0e7c96]",
    checkColor: "text-[#1FB5D6]",
    button:
      "bg-[#14235C] text-white hover:bg-[#1e337f]",
  },
  navy: {
    topLine: "from-[#14235C] to-[#3b52a5]",
    tierText: "text-[#14235C]/70",
    checkColor: "text-[#14235C]",
    button:
      "bg-[#14235C]/10 text-[#14235C] hover:bg-[#14235C] hover:text-white",
  },
} as const;

function buildSponsorWaHref(tier: string, price: string): string {
  const waText = encodeURIComponent(
    `Hola, quiero información para patrocinar la Carrera 10K Trujillo en el nivel ${tier} (${price}).`,
  );
  return `${EVENT_CONFIG.coordinator.whatsappUrl}?text=${waText}`;
}

export function SponsorshipAndFooter({
  sponsorsSlot,
}: {
  sponsorsSlot?: ReactNode;
}) {
  return (
    <>
      {/* 9. Patrocinio */}
      <section
        id="patrocinio"
        className="relative scroll-mt-20 overflow-hidden bg-[#F4F6FA] py-10 sm:py-12"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 12% 18%, rgba(242,106,27,0.07) 0%, transparent 45%), radial-gradient(ellipse at 88% 85%, rgba(31,181,214,0.09) 0%, transparent 45%)",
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
            d="M 0 325 C 160 230, 285 125, 420 0"
            stroke="#F26A1B"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F26A1B]">
                Patrocinio
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#14235C] sm:text-4xl">
                Impulsa el deporte trujillano con tu marca
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#14235C]/70">
              Elige el nivel de patrocinio y coordina directamente por WhatsApp
              con el comité organizador.
            </p>
          </div>

          {/* 1. Nivel insignia horizontal: Premium ($400) */}
          <RevealOnScroll className="mt-8 overflow-hidden rounded-[24px] bg-[#0b153a] text-white shadow-[0_14px_36px_rgba(11,21,58,0.18)]">
            <div className="h-[3px] w-full bg-gradient-to-r from-[#F5A623] via-[#F26A1B] to-[#1FB5D6]" />
            <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-4">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#F5A623]">
                  Nivel insignia · {PREMIUM_TIER.tier}
                </p>
                <p className="mt-2 text-4xl font-extrabold tabular-nums tracking-tight text-white sm:text-5xl">
                  {PREMIUM_TIER.price}
                </p>
                <a
                  href={buildSponsorWaHref(PREMIUM_TIER.tier, PREMIUM_TIER.price)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F26A1B] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#F26A1B]/30 transition-transform hover:bg-[#dc5b11] active:scale-95 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Quiero patrocinar
                </a>
              </div>

              <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 border-t border-white/10 pt-6 text-sm text-white/85 sm:grid-cols-2 lg:col-span-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                {PREMIUM_TIER.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A623]"
                      aria-hidden="true"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </RevealOnScroll>

          {/* 2. Tres niveles complementarios: Oro, Plata, Bronce */}
          <RevealOnScroll
            delayMs={100}
            className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3"
          >
            {SECONDARY_TIERS.map((plan) => {
              const style =
                SECONDARY_STYLES[
                  plan.accent as keyof typeof SECONDARY_STYLES
                ] ?? SECONDARY_STYLES.navy;

              return (
                <div
                  key={plan.tier}
                  className="flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#14235C]/10 bg-white shadow-[0_4px_20px_rgba(20,35,92,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(20,35,92,0.08)]"
                >
                  <div
                    className={`h-[3px] w-full bg-gradient-to-r ${style.topLine}`}
                  />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-baseline justify-between gap-3 border-b border-[#14235C]/10 pb-4">
                        <p
                          className={`text-xs font-extrabold uppercase tracking-[0.16em] ${style.tierText}`}
                        >
                          {plan.tier}
                        </p>
                        <p className="text-2xl font-extrabold tabular-nums tracking-tight text-[#14235C]">
                          {plan.price}
                        </p>
                      </div>

                      <ul className="mt-4 space-y-2.5 text-sm leading-snug text-[#14235C]/80">
                        {plan.benefits.map((benefit) => (
                          <li key={benefit} className="flex items-start gap-2.5">
                            <Check
                              className={`mt-0.5 h-4 w-4 shrink-0 ${style.checkColor}`}
                              aria-hidden="true"
                            />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href={buildSponsorWaHref(plan.tier, plan.price)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-all active:scale-95 ${style.button}`}
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Quiero patrocinar
                    </a>
                  </div>
                </div>
              );
            })}
          </RevealOnScroll>

          {/* Solo se muestra si existen patrocinantes confirmados en BD */}
          {sponsorsSlot}
        </div>
      </section>

      {/* 10. Contacto y pie */}
      <footer className="relative overflow-hidden bg-[#0c163d] pb-24 pt-10 text-white md:pb-10">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 15% 20%, rgba(242,106,27,0.10) 0%, transparent 45%), radial-gradient(ellipse at 85% 80%, rgba(31,181,214,0.12) 0%, transparent 45%)",
          }}
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute -right-12 top-0 h-full w-[460px] opacity-[0.13]"
          style={{
            maskImage:
              "radial-gradient(ellipse at 90% 35%, black 15%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 90% 35%, black 15%, transparent 72%)",
          }}
          viewBox="0 0 460 320"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 40 320 C 130 200, 250 110, 460 20"
            stroke="#1FB5D6"
            strokeWidth="2"
          />
          <path
            d="M 110 320 C 195 210, 305 130, 460 65"
            stroke="#F26A1B"
            strokeWidth="2"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Identidad y organizador */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3.5">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white p-2 shadow-md">
                  <div className="relative h-full w-full">
                    <Image
                      src="/Logo.jpeg"
                      alt={`Logo ${EVENT_CONFIG.shortName}`}
                      fill
                      sizes="56px"
                      className="object-contain"
                    />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1FB5D6]">
                    Contacto oficial
                  </p>
                  <h2 className="mt-0.5 text-lg font-extrabold leading-snug text-white sm:text-xl">
                    {EVENT_CONFIG.name}
                  </h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-white/75">
                {EVENT_CONFIG.organizer}, Estado Trujillo, Venezuela.
              </p>
              <div className="mt-3 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/75">
                <Code2
                  className="h-3.5 w-3.5 shrink-0 text-[#1FB5D6]"
                  aria-hidden="true"
                />
                <span>
                  Desarrollado por{" "}
                  <strong className="font-bold text-white">Juan Alvarez</strong>
                </span>
                <span className="text-white/30">·</span>
                <a
                  href="https://wa.me/584129164371"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#1FB5D6] transition-colors hover:text-[#67e8f9]"
                >
                  +58 412-9164371
                </a>
                <span className="text-white/30">·</span>
                <span className="font-semibold text-[#F5A623]">
                  @Juanjalvarezz
                </span>
              </div>
            </div>

            {/* Coordinación y WhatsApp */}
            <div className="rounded-[24px] border border-white/12 bg-white/6 p-5 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F5A623]">
                Coordinación general
              </p>
              <p className="mt-1.5 text-lg font-extrabold text-white">
                {EVENT_CONFIG.coordinator.name}
              </p>
              <a
                href={EVENT_CONFIG.coordinator.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1FB5D6] px-5 py-3 text-sm font-bold text-[#14235C] transition-transform hover:bg-[#3cc5e3] active:scale-95"
              >
                WhatsApp: {EVENT_CONFIG.coordinator.whatsappDisplay}
              </a>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
            <p>
              {EVENT_CONFIG.dateDisplay} · Salida{" "}
              {EVENT_CONFIG.startTimeDisplay} · {EVENT_CONFIG.location}
            </p>
            <Link
              href="/admin"
              className="font-semibold text-white/70 transition-colors hover:text-white"
            >
              Acceso comité organizador →
            </Link>
          </div>
        </div>
      </footer>

      {/* Botón fijo inferior para móvil */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#14235C]/10 bg-white/90 px-4 py-3 backdrop-blur-xl md:hidden">
        <InscribirmeTrigger className="flex w-full items-center justify-center rounded-full bg-[#F26A1B] py-3.5 text-base font-bold text-white shadow-lg shadow-[#F26A1B]/30 transition-transform active:scale-95">
          Inscribirme
        </InscribirmeTrigger>
      </div>
    </>
  );
}
