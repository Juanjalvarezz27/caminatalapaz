import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { EVENT_CONFIG } from "@/config/event";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${EVENT_CONFIG.name} | Inscripciones Oficiales`,
  description:
    "Competencia atlética de calle 10K en el Municipio Trujillo, Domingo 31 de enero de 2027. Salida 7:00 a. m. desde Tres Esquinas. Organiza la Alcaldía del Municipio Trujillo.",
  icons: {
    icon: "/Logo.jpeg",
    shortcut: "/Logo.jpeg",
    apple: "/Logo.jpeg",
  },
  openGraph: {
    title: `${EVENT_CONFIG.name} | Inscripciones Oficiales`,
    description:
      "Domingo 31 de enero de 2027 · Salida 7:00 a. m. desde Tres Esquinas. Inscripciones abiertas en línea.",
    locale: "es_VE",
    type: "website",
    images: [
      {
        url: "/Logo.jpeg",
        alt: EVENT_CONFIG.name,
      },
    ],
  },
  twitter: {
    card: "summary",
    title: `${EVENT_CONFIG.name} | Inscripciones Oficiales`,
    description:
      "Domingo 31 de enero de 2027 · Salida 7:00 a. m. desde Tres Esquinas.",
    images: ["/Logo.jpeg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#14235C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-VE" className={`${poppins.variable} scroll-smooth`}>
      <body className="min-h-screen bg-[#F5F5F7] font-sans text-[#14235C] antialiased selection:bg-[#1FB5D6]/25 selection:text-[#14235C]">
        {children}
      </body>
    </html>
  );
}
