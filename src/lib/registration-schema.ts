import { z } from "zod";
import { EVENT_CONFIG } from "@/config/event";
import { calculateAgeAtEvent, normalizeDocumentId } from "@/lib/domain";

export const BLOOD_TYPES = [
  "O+",
  "O-",
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "No sé",
] as const;

export const registrationPayloadSchema = z
  .object({
    // Campo honeypot oculto para descartar bots.
    website: z.string().max(0).optional().default(""),
    fullName: z
      .string()
      .trim()
      .min(3, "Ingresa tus nombres y apellidos completos.")
      .max(120, "El nombre es demasiado largo."),
    documentId: z
      .string()
      .trim()
      .min(5, "Ingresa una cédula o pasaporte válido.")
      .max(24, "El documento es demasiado largo.")
      .transform(normalizeDocumentId),
    birthDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha de nacimiento válida."),
    sex: z.enum(["FEMENINO", "MASCULINO"], {
      error: "Selecciona el sexo.",
    }),
    phone: z
      .string()
      .trim()
      .min(7, "Ingresa un teléfono WhatsApp válido.")
      .max(25, "El teléfono es demasiado largo."),
    email: z.string().trim().email("Ingresa un correo electrónico válido."),
    state: z
      .string()
      .trim()
      .min(2, "Indica el estado de residencia.")
      .max(60),
    municipality: z
      .string()
      .trim()
      .min(2, "Indica el municipio de residencia.")
      .max(80),
    club: z.string().trim().max(80).optional().default(""),
    bloodType: z.enum(BLOOD_TYPES, {
      error: "Selecciona un tipo de sangre.",
    }),
    medicalNotes: z.string().trim().max(400).optional().default(""),
    emergencyName: z
      .string()
      .trim()
      .min(3, "Indica el nombre del contacto de emergencia.")
      .max(120),
    emergencyPhone: z
      .string()
      .trim()
      .min(7, "Indica el teléfono del contacto de emergencia.")
      .max(25),
    guardianName: z.string().trim().max(120).optional().default(""),
    guardianDocument: z.string().trim().max(24).optional().default(""),
    guardianPhone: z.string().trim().max(25).optional().default(""),
    guardianAuthorized: z.boolean().optional().default(false),
    courtesyCode: z
      .string()
      .trim()
      .max(40)
      .optional()
      .default("")
      .transform((v) => v.toUpperCase()),
    paymentRef: z.string().trim().max(60).optional().default(""),
    paymentDate: z.string().trim().max(20).optional().default(""),
    receiptUrl: z.string().trim().max(500).optional().default(""),
    receiptKey: z.string().trim().max(255).optional().default(""),
    receiptMime: z.string().trim().max(100).optional().default(""),
    acceptedHealth: z.literal(true, {
      error: "Debes aceptar la declaración de salud y deslinde.",
    }),
    acceptedRules: z.literal(true, {
      error: "Debes aceptar el reglamento oficial.",
    }),
    acceptedData: z.literal(true, {
      error: "Debes autorizar el uso de datos e imagen.",
    }),
  })
  .superRefine((data, ctx) => {
    const age = calculateAgeAtEvent(data.birthDate);
    if (Number.isNaN(age) || age < EVENT_CONFIG.minAge) {
      ctx.addIssue({
        code: "custom",
        path: ["birthDate"],
        message: `La edad mínima al 31/01/2027 es de ${EVENT_CONFIG.minAge} años.`,
      });
    }
    if (age > 110) {
      ctx.addIssue({
        code: "custom",
        path: ["birthDate"],
        message: "Verifica la fecha de nacimiento ingresada.",
      });
    }

    if (age < 18) {
      if (data.guardianName.trim().length < 3) {
        ctx.addIssue({
          code: "custom",
          path: ["guardianName"],
          message: "El nombre del representante es obligatorio para menores de 18 años.",
        });
      }
      if (data.guardianDocument.trim().length < 5) {
        ctx.addIssue({
          code: "custom",
          path: ["guardianDocument"],
          message: "La cédula del representante es obligatoria para menores de 18 años.",
        });
      }
      if (data.guardianPhone.trim().length < 7) {
        ctx.addIssue({
          code: "custom",
          path: ["guardianPhone"],
          message: "El teléfono del representante es obligatorio para menores de 18 años.",
        });
      }
      if (!data.guardianAuthorized) {
        ctx.addIssue({
          code: "custom",
          path: ["guardianAuthorized"],
          message: "Debes confirmar la autorización del representante legal.",
        });
      }
    }

    if (!data.courtesyCode) {
      if (data.paymentRef.trim().length < 4) {
        ctx.addIssue({
          code: "custom",
          path: ["paymentRef"],
          message: "Ingresa el número de referencia del Pago Móvil.",
        });
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data.paymentDate)) {
        ctx.addIssue({
          code: "custom",
          path: ["paymentDate"],
          message: "Selecciona la fecha del pago.",
        });
      }
      if (!data.receiptUrl || !data.receiptKey) {
        ctx.addIssue({
          code: "custom",
          path: ["receiptUrl"],
          message: "Debes subir la captura o PDF del comprobante de pago.",
        });
      }
    }
  });

export const statusLookupSchema = z.object({
  documentId: z
    .string()
    .trim()
    .min(5, "Ingresa tu cédula o pasaporte.")
    .transform(normalizeDocumentId),
  code: z
    .string()
    .trim()
    .min(5, "Ingresa tu código de inscripción.")
    .transform((v) => v.toUpperCase()),
});

export type RegistrationPayload = z.infer<typeof registrationPayloadSchema>;
