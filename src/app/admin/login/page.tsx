"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "No se pudo iniciar sesión.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Error de conexión al iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_#1f3a8a_0%,_#14235C_52%,_#0b153a_100%)] px-4 py-12">
      {/* Relieve andino y cintas de velocidad coherentes con la portada */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-[#F26A1B]/18 blur-[110px]" />
        <div className="absolute right-0 top-0 h-[420px] w-[420px] rounded-full bg-[#1FB5D6]/20 blur-[120px]" />
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 720"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 720 L0 560 L190 480 L380 545 L620 420 L860 520 L1110 390 L1320 475 L1440 430 L1440 720 Z"
            fill="#08102e"
            fillOpacity="0.45"
          />
          <path
            d="M-120 620 C 320 560, 680 310, 1520 80"
            stroke="#1FB5D6"
            strokeOpacity="0.22"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M-80 675 C 360 600, 740 355, 1540 135"
            stroke="#F26A1B"
            strokeOpacity="0.28"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="relative w-full max-w-md rounded-[28px] bg-white p-7 shadow-2xl ring-1 ring-white/20 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="relative h-16 w-24 overflow-hidden rounded-2xl border border-[#14235C]/10 bg-white p-1">
            <Image
              src="/Logo.jpeg"
              alt={EVENT_CONFIG.shortName}
              fill
              sizes="96px"
              className="object-contain"
              priority
            />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#14235C]">
            Panel del comité
          </h1>
          <p className="mt-1 text-xs font-medium text-[#14235C]/65">
            {EVENT_CONFIG.name}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
              Usuario
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
              Contraseña
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] py-3 pl-4 pr-11 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                aria-pressed={showPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#14235C]/55 transition-colors hover:bg-[#14235C]/5 hover:text-[#14235C]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#F26A1B] py-3.5 text-sm font-bold text-white shadow-md shadow-[#F26A1B]/25 transition-transform hover:bg-[#dc5b11] active:scale-95 disabled:opacity-60"
          >
            {loading ? "Verificando..." : "Entrar al panel"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-[#14235C]/65 hover:text-[#14235C]"
          >
            ← Volver a la página pública
          </Link>
        </div>
      </div>
    </div>
  );
}
