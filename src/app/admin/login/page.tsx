"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EVENT_CONFIG } from "@/config/event";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#14235C] px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] bg-white p-7 shadow-2xl sm:p-9">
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
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
            />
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
