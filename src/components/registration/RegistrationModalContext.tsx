"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { RegistrationFlow } from "@/components/registration/RegistrationFlow";
import { EVENT_CONFIG } from "@/config/event";

interface RegistrationModalContextValue {
  openModal: () => void;
  closeModal: () => void;
}

const RegistrationModalContext =
  createContext<RegistrationModalContextValue | null>(null);

export function useRegistrationModal(): RegistrationModalContextValue | null {
  return useContext(RegistrationModalContext);
}

export function RegistrationModalProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = useCallback(() => setIsOpen(true), []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeModal]);

  return (
    <RegistrationModalContext.Provider value={{ openModal, closeModal }}>
      {children}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#060c24]/75 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Inscripción oficial 10K Trujillo"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] bg-[#F5F5F7] shadow-2xl ring-1 ring-white/20 sm:max-h-[90vh] sm:rounded-[28px]">
            {/* Cabecera fija del modal */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#14235C]/10 bg-white px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-[#14235C]/10 bg-white p-0.5">
                  <Image
                    src="/Logo.jpeg"
                    alt={`Logo ${EVENT_CONFIG.shortName}`}
                    fill
                    sizes="36px"
                    className="object-contain"
                  />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#F26A1B]">
                    Inscripción oficial
                  </p>
                  <h2 className="text-sm font-extrabold text-[#14235C] sm:text-base">
                    {EVENT_CONFIG.shortName} · {EVENT_CONFIG.dateDisplay}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Cerrar ventana de inscripción"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7] text-[#14235C] transition hover:bg-[#14235C]/10 active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Cuerpo con scroll interno */}
            <div className="overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
              <RegistrationFlow inModal />
            </div>
          </div>
        </div>
      )}
    </RegistrationModalContext.Provider>
  );
}
