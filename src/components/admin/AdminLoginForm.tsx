"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      const json = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !json.ok) {
        setError(json.error ?? "Credenciales incorrectas.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Error de conexión con el servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#14235C] px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] bg-white p-7 shadow-2xl sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="relative h-16 w-16 overflow-hidden rounded-2xl border border-[#14235C]/10 bg-white p-1 shadow-sm">
            <Image
              src="/Logo.jpeg"
              alt={EVENT_CONFIG.shortName}
              fill
              sizes="64px"
              className="object-contain"
              priority
            />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#14235C]">
            Panel del Comité
          </h1>
          <p className="mt-1 text-xs font-medium text-[#14235C]/65">
            {EVENT_CONFIG.name}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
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
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#F26A1B] py-3.5 text-sm font-bold text-white shadow-md shadow-[#F26A1B]/25 transition-transform hover:bg-[#dc5b11] active:scale-95 disabled:opacity-60"
          >
            {loading ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-[#14235C]/65 hover:text-[#14235C]"
          >
            ← Volver a la página principal
          </Link>
        </div>
      </div>
    </div>
  );
}
