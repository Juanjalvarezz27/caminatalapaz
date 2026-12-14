import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { EVENT_CONFIG } from "@/config/event";

const TIER_STYLES = {
  gold: {
    card: "bg-[#14235C] text-white shadow-xl shadow-[#14235C]/20 ring-1 ring-[#F5A623]/40",
    bar: "bg-[#F5A623]",
    tierName: "text-[#F5A623]",
    price: "text-white",
    text: "text-white/85",
    check: "text-[#F5A623]",
    button:
      "bg-[#F26A1B] text-white shadow-md shadow-[#F26A1B]/30 hover:bg-[#dc5b11]",
  },
  orange: {
    card: "bg-white text-[#14235C] shadow-sm ring-1 ring-[#14235C]/10",
    bar: "bg-[#F26A1B]",
    tierName: "text-[#F26A1B]",
    price: "text-[#14235C]",
    text: "text-[#14235C]/80",
    check: "text-[#F26A1B]",
    button: "bg-[#14235C] text-white hover:bg-[#1e337f]",
  },
  turquoise: {
    card: "bg-white text-[#14235C] shadow-sm ring-1 ring-[#14235C]/10",
    bar: "bg-[#1FB5D6]",
    tierName: "text-[#0e7c96]",
    price: "text-[#14235C]",
    text: "text-[#14235C]/80",
    check: "text-[#1FB5D6]",
    button: "bg-[#14235C] text-white hover:bg-[#1e337f]",
  },
  navy: {
    card: "bg-[#E8EEF6] text-[#14235C] ring-1 ring-[#14235C]/12",
    bar: "bg-[#14235C]",
    tierName: "text-[#14235C]",
    price: "text-[#14235C]",
    text: "text-[#14235C]/80",
    check: "text-[#14235C]",
    button: "bg-[#14235C] text-white hover:bg-[#1e337f]",
  },
} as const;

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
        className="scroll-mt-20 bg-[#F4F6FA] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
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

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {EVENT_CONFIG.sponsorshipTiers.map((plan) => {
              const style = TIER_STYLES[plan.accent];
              const waText = encodeURIComponent(
                `Hola, quiero información para patrocinar la Carrera 10K Trujillo en el nivel ${plan.tier} (${plan.price}).`,
              );
              const waHref = `${EVENT_CONFIG.coordinator.whatsappUrl}?text=${waText}`;

              return (
                <div
                  key={plan.tier}
                  className={`flex flex-col justify-between overflow-hidden rounded-[26px] p-6 transition-transform duration-200 hover:-translate-y-0.5 ${style.card}`}
                >
                  <div>
                    <div className={`h-1.5 w-12 rounded-full ${style.bar}`} />
                    <p
                      className={`mt-4 text-xs font-extrabold uppercase tracking-wider ${style.tierName}`}
                    >
                      {plan.tier}
                    </p>
                    <p
                      className={`mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl ${style.price}`}
                    >
                      {plan.price}
                    </p>

                    <ul
                      className={`mt-5 space-y-2.5 border-t pt-5 text-[13px] leading-snug ${
                        plan.accent === "gold"
                          ? "border-white/15"
                          : "border-[#14235C]/10"
                      } ${style.text}`}
                    >
                      {plan.benefits.map((benefit) => (
                        <li key={benefit} className="flex items-start gap-2">
                          <span
                            className={`mt-0.5 shrink-0 font-extrabold ${style.check}`}
                          >
                            ✓
                          </span>
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-6 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-bold transition-transform active:scale-95 ${style.button}`}
                  >
                    Quiero patrocinar
                  </a>
                </div>
              );
            })}
          </div>

          {/* Solo se muestra si existen patrocinantes confirmados en BD */}
          {sponsorsSlot}
        </div>
      </section>

      {/* 10. Contacto y pie */}
      <footer className="relative bg-[#0c163d] pb-28 pt-14 text-white md:pb-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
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

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center">
            <p>
              {EVENT_CONFIG.dateDisplay} · Salida{" "}
              {EVENT_CONFIG.startTimeDisplay} · {EVENT_CONFIG.location}
            </p>
            <Link
              href="/admin"
              className="font-semibold text-white/65 transition-colors hover:text-white"
            >
              Acceso comité organizador →
            </Link>
          </div>
        </div>
      </footer>

      {/* Botón fijo inferior para móvil */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#14235C]/10 bg-white/90 px-4 py-3 backdrop-blur-xl md:hidden">
        <Link
          href="/inscripcion"
          className="flex w-full items-center justify-center rounded-full bg-[#F26A1B] py-3.5 text-base font-bold text-white shadow-lg shadow-[#F26A1B]/30 transition-transform active:scale-95"
        >
          Inscribirme
        </Link>
      </div>
    </>
  );
}
