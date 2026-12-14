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

export const metadata: Metadata = {
  title: `${EVENT_CONFIG.name} | Inscripciones Oficiales`,
  description:
    "Competencia atlética de calle 10K en el Municipio Trujillo, Domingo 31 de enero de 2027. Salida 7:00 a. m. desde Tres Esquinas. Organiza la Alcaldía del Municipio Trujillo.",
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
