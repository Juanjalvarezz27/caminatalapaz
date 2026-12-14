import { randomBytes } from "node:crypto";
import { EVENT_CONFIG } from "@/config/event";
import type { Category, Sex } from "@/generated/prisma/enums";

export function normalizeDocumentId(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

// Calcula la edad exacta cumplida al 31 de enero de 2027.
export function calculateAgeAtEvent(birthDateInput: Date | string): number {
  const birth =
    typeof birthDateInput === "string"
      ? new Date(`${birthDateInput.slice(0, 10)}T00:00:00Z`)
      : new Date(
          Date.UTC(
            birthDateInput.getUTCFullYear(),
            birthDateInput.getUTCMonth(),
            birthDateInput.getUTCDate(),
          ),
        );

  const eventDate = new Date(`${EVENT_CONFIG.eventDateOnly}T00:00:00Z`);
  let age = eventDate.getUTCFullYear() - birth.getUTCFullYear();
  const monthDiff = eventDate.getUTCMonth() - birth.getUTCMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && eventDate.getUTCDate() < birth.getUTCDate())
  ) {
    age -= 1;
  }

  return age;
}

export function resolveCategory(ageAtEvent: number, sex: Sex): Category {
  if (ageAtEvent >= EVENT_CONFIG.seniorMinAge) {
    return "ADULTOS_MAYORES";
  }
  return sex === "FEMENINO" ? "LIBRE_FEMENINO" : "LIBRE_MASCULINO";
}

export function formatDorsal(dorsal: number | null | undefined): string {
  if (dorsal == null) return "---";
  return String(dorsal).padStart(3, "0");
}

export function generateRegistrationCode(): string {
  const token = randomBytes(4).toString("hex").toUpperCase();
  return `10K-${token}`;
}
