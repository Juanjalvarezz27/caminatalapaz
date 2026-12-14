import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getAdminSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const f = createUploadthing();

export const ourFileRouter = {
  // Comprobantes de pago: imágenes ya comprimidas en cliente (<= 2 MB) o PDF (<= 4 MB).
  receiptUploader: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 },
    pdf: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(async ({ req }) => {
      const ip = getClientIp(req.headers);
      const limit = checkRateLimit(`upload:${ip}`, 10, 10 * 60 * 1000);
      if (!limit.allowed) {
        throw new UploadThingError(
          "Demasiados intentos de subida. Espera unos minutos.",
        );
      }
      return { uploadedAt: Date.now() };
    })
    .onUploadComplete(async ({ file }) => {
      return {
        url: file.ufsUrl,
        key: file.key,
        mime: file.type,
      };
    }),

  // Logos de patrocinantes: solo administradores autenticados.
  sponsorLogoUploader: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 },
  })
    .middleware(async () => {
      const session = await getAdminSession();
      if (!session) {
        throw new UploadThingError("No autorizado.");
      }
      return { adminId: session.sub };
    })
    .onUploadComplete(async ({ file }) => {
      return {
        url: file.ufsUrl,
        key: file.key,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
