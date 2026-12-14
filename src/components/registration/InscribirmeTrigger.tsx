"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useRegistrationModal } from "./RegistrationModalContext";

export function InscribirmeTrigger({
  className,
  children,
  onBeforeOpen,
}: {
  className?: string;
  children: ReactNode;
  onBeforeOpen?: () => void;
}) {
  const modal = useRegistrationModal();

  if (modal) {
    return (
      <button
        type="button"
        onClick={() => {
          onBeforeOpen?.();
          modal.openModal();
        }}
        className={className}
      >
        {children}
      </button>
    );
  }

  return (
    <Link href="/inscripcion" className={className}>
      {children}
    </Link>
  );
}
