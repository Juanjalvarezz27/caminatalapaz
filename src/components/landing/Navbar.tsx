"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { InscribirmeTrigger } from "@/components/registration/InscribirmeTrigger";
import { EVENT_CONFIG } from "@/config/event";

const NAV_LINKS = [
  { href: "#la-carrera", label: "La carrera" },
  { href: "#ruta", label: "Ruta" },
  { href: "#premios", label: "Premios" },
  { href: "#horario", label: "Horario" },
  { href: "#patrocinio", label: "Patrocinio" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#14235C]/10 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          href="#"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
        >
          <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-[#14235C]/10 bg-white p-0.5 shadow-sm">
            <Image
              src="/Logo.jpeg"
              alt={`Logo ${EVENT_CONFIG.name}`}
              fill
              sizes="40px"
              className="object-contain"
              priority
            />
          </div>
          <span className="text-sm font-bold tracking-tight text-[#14235C] sm:text-base">
            10K Trujillo
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-[#14235C]/80 transition-colors hover:bg-[#14235C]/5 hover:text-[#14235C]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <InscribirmeTrigger className="hidden rounded-full bg-[#F26A1B] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#F26A1B]/30 transition-transform hover:bg-[#dc5b11] active:scale-95 md:inline-flex">
            Inscribirme
          </InscribirmeTrigger>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#14235C]/15 bg-white text-[#14235C] transition-transform active:scale-95 md:hidden"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              {menuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#14235C]/10 bg-white/95 px-4 pb-4 pt-2 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Menú móvil">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-[#14235C] transition-colors hover:bg-[#F5F5F7]"
              >
                {link.label}
              </a>
            ))}
            <InscribirmeTrigger
              onBeforeOpen={() => setMenuOpen(false)}
              className="mt-2 flex items-center justify-center rounded-full bg-[#F26A1B] px-5 py-3 text-sm font-semibold text-white shadow-sm"
            >
              Inscribirme ahora
            </InscribirmeTrigger>
          </nav>
        </div>
      )}
    </header>
  );
}
