import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { RegistrationFlow } from "@/components/registration/RegistrationFlow";
import { EVENT_CONFIG } from "@/config/event";

export const metadata: Metadata = {
  title: `Inscripción | ${EVENT_CONFIG.name}`,
  description:
    "Inscríbete en la Carrera 10K Trujillo de Nuestra Señora de la Paz o consulta el estado de tu registro.",
};

export default function InscripcionPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <header className="sticky top-0 z-40 border-b border-[#14235C]/10 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-sm font-bold text-[#14235C] transition-opacity hover:opacity-80"
          >
            <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-[#14235C]/10 bg-white p-0.5">
              <Image
                src="/Logo.jpeg"
                alt={`Logo ${EVENT_CONFIG.shortName}`}
                fill
                sizes="36px"
                className="object-contain"
              />
            </div>
            <span>Volver a la carrera</span>
          </Link>
          <span className="rounded-full bg-[#14235C]/8 px-3 py-1 text-xs font-bold text-[#14235C]">
            Inscripción oficial
          </span>
        </div>
      </header>

      <main>
        <RegistrationFlow />
      </main>
    </div>
  );
}
