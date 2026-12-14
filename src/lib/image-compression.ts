export interface CompressedReceiptResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  wasCompressed: boolean;
}

const MAX_PDF_BYTES = 5 * 1024 * 1024;
const MAX_RAW_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_DIMENSION_PX = 1280;
const TARGET_IMAGE_BYTES = 180 * 1024;

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("No se pudo leer la imagen seleccionada."));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

// Reduce capturas de pantalla a ~80-180 KB en WebP/JPEG manteniendo legibles referencia y monto.
export async function compressReceiptFile(
  file: File,
): Promise<CompressedReceiptResult> {
  if (file.type === "application/pdf") {
    if (file.size > MAX_PDF_BYTES) {
      throw new Error("El archivo PDF supera el límite permitido de 5 MB.");
    }
    return {
      file,
      originalSize: file.size,
      compressedSize: file.size,
      wasCompressed: false,
    };
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Solo se permiten imágenes (JPG, PNG, WebP) o archivos PDF.");
  }

  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error("La imagen original supera los 15 MB permitidos.");
  }

  const img = await loadImageElement(file);
  const scale = Math.min(
    1,
    MAX_DIMENSION_PX / Math.max(img.naturalWidth || 1, img.naturalHeight || 1),
  );
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("El navegador no pudo inicializar el compresor de imagen.");
  }

  // Fondo blanco para PNG transparentes al convertir a formatos con pérdida.
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const preferredFormats = ["image/webp", "image/jpeg"];
  const qualities = [0.72, 0.62, 0.52, 0.44];

  let bestBlob: Blob | null = null;
  let chosenMime = "image/jpeg";

  for (const mime of preferredFormats) {
    for (const quality of qualities) {
      const candidate = await canvasToBlob(canvas, mime, quality);
      if (!candidate || candidate.type !== mime) {
        break;
      }
      bestBlob = candidate;
      chosenMime = mime;
      if (candidate.size <= TARGET_IMAGE_BYTES) {
        break;
      }
    }
    if (bestBlob) {
      break;
    }
  }

  if (!bestBlob) {
    throw new Error("No fue posible comprimir la imagen.");
  }

  const ext = chosenMime === "image/webp" ? "webp" : "jpg";
  const baseName = file.name.replace(/\.[^.]+$/, "") || "comprobante";
  const compressedFile = new File([bestBlob], `${baseName}.${ext}`, {
    type: chosenMime,
    lastModified: Date.now(),
  });

  if (compressedFile.size > MAX_PDF_BYTES) {
    throw new Error("La imagen comprimida aún supera los 5 MB permitidos.");
  }

  return {
    file: compressedFile,
    originalSize: file.size,
    compressedSize: compressedFile.size,
    wasCompressed: true,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
