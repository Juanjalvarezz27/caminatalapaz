"use client";

import { useEffect, useMemo, useState } from "react";
import { EVENT_CONFIG } from "@/config/event";
import { calculateAgeAtEvent, resolveCategory } from "@/lib/domain";
import { compressReceiptFile, formatBytes } from "@/lib/image-compression";
import { BLOOD_TYPES } from "@/lib/registration-schema";
import { useUploadThing } from "@/lib/uploadthing";
import { StatusLookup } from "./StatusLookup";

interface PublicEventConfig {
  bcvRate: number;
  bcvRateDate: string;
  paymentBank: string;
  paymentPhone: string;
  paymentIdNumber: string;
  registrationsOpen: boolean;
  remainingSpots: number;
  maxCapacity: number;
  entryFeeUsd: number;
}

interface SuccessState {
  code: string;
  documentId: string;
  status: "PENDING" | "APPROVED";
  category: string;
  dorsal: string | null;
  isCourtesy: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  LIBRE_FEMENINO: "Libre Femenino (15 a 50 años)",
  LIBRE_MASCULINO: "Libre Masculino (15 a 50 años)",
  ADULTOS_MAYORES: "Adultos Mayores (51 años o más)",
};

export function RegistrationFlow() {
  const [tab, setTab] = useState<"register" | "status">("register");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [config, setConfig] = useState<PublicEventConfig | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);

  // Paso 1
  const [fullName, setFullName] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [sex, setSex] = useState<"FEMENINO" | "MASCULINO">("MASCULINO");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [stateName, setStateName] = useState("Trujillo");
  const [municipality, setMunicipality] = useState("Trujillo");
  const [club, setClub] = useState("");

  // Paso 2
  const [bloodType, setBloodType] = useState<(typeof BLOOD_TYPES)[number]>("No sé");
  const [medicalNotes, setMedicalNotes] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [guardianDocument, setGuardianDocument] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [guardianAuthorized, setGuardianAuthorized] = useState(false);

  // Paso 3
  const [courtesyInput, setCourtesyInput] = useState("");
  const [validatedCourtesy, setValidatedCourtesy] = useState<string | null>(null);
  const [courtesyMessage, setCourtesyMessage] = useState<string | null>(null);
  const [checkingCourtesy, setCheckingCourtesy] = useState(false);

  const [paymentRef, setPaymentRef] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [receiptKey, setReceiptKey] = useState("");
  const [receiptMime, setReceiptMime] = useState("");
  const [compressionInfo, setCompressionInfo] = useState<string | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  const [acceptedHealth, setAcceptedHealth] = useState(false);
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [acceptedData, setAcceptedData] = useState(false);
  const [website, setWebsite] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<SuccessState | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const { startUpload } = useUploadThing("receiptUploader");

  useEffect(() => {
    let active = true;
    fetch("/api/inscripcion/config")
      .then(async (res) => {
        const data = (await res.json()) as PublicEventConfig & { error?: string };
        if (!active) return;
        setPaymentDate((prev) => prev || new Date().toISOString().slice(0, 10));
        if (!res.ok) {
          setConfigError(data.error ?? "No se pudo cargar la configuración.");
          return;
        }
        setConfig(data);
      })
      .catch(() => {
        if (active) {
          setConfigError("Error de conexión al consultar los cupos vigentes.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const ageAtEvent = useMemo(() => {
    if (!birthDate) return null;
    return calculateAgeAtEvent(birthDate);
  }, [birthDate]);

  const computedCategory = useMemo(() => {
    if (ageAtEvent == null || ageAtEvent < EVENT_CONFIG.minAge) return null;
    return resolveCategory(ageAtEvent, sex);
  }, [ageAtEvent, sex]);

  const isMinor = ageAtEvent != null && ageAtEvent >= EVENT_CONFIG.minAge && ageAtEvent < 18;

  const amountVesDisplay = useMemo(() => {
    if (!config) return "--";
    return (config.entryFeeUsd * config.bcvRate).toLocaleString("es-VE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }, [config]);

  function validateStep1(): string | null {
    if (fullName.trim().length < 3) return "Ingresa tus nombres y apellidos.";
    if (documentId.trim().length < 5) return "Ingresa una cédula o pasaporte válido.";
    if (!birthDate) return "Selecciona tu fecha de nacimiento.";
    if (ageAtEvent == null || ageAtEvent < EVENT_CONFIG.minAge) {
      return `La edad mínima al 31/01/2027 es de ${EVENT_CONFIG.minAge} años.`;
    }
    if (phone.trim().length < 7) return "Ingresa un teléfono WhatsApp válido.";
    if (!email.includes("@")) return "Ingresa un correo electrónico válido.";
    if (stateName.trim().length < 2) return "Indica tu estado de residencia.";
    if (municipality.trim().length < 2) return "Indica tu municipio de residencia.";
    return null;
  }

  function validateStep2(): string | null {
    if (emergencyName.trim().length < 3) {
      return "Indica el nombre de tu contacto de emergencia.";
    }
    if (emergencyPhone.trim().length < 7) {
      return "Indica el teléfono de tu contacto de emergencia.";
    }
    if (isMinor) {
      if (guardianName.trim().length < 3) {
        return "Indica el nombre del representante legal.";
      }
      if (guardianDocument.trim().length < 5) {
        return "Indica la cédula del representante legal.";
      }
      if (guardianPhone.trim().length < 7) {
        return "Indica el teléfono del representante legal.";
      }
      if (!guardianAuthorized) {
        return "Debes confirmar la autorización del representante legal.";
      }
    }
    return null;
  }

  function handleNextStep() {
    setFormError(null);
    if (step === 1) {
      const err = validateStep1();
      if (err) {
        setFormError(err);
        return;
      }
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (step === 2) {
      const err = validateStep2();
      if (err) {
        setFormError(err);
        return;
      }
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function handleValidateCourtesy() {
    const clean = courtesyInput.trim().toUpperCase();
    if (!clean) {
      setValidatedCourtesy(null);
      setCourtesyMessage(null);
      return;
    }
    setCheckingCourtesy(true);
    setCourtesyMessage(null);
    setFormError(null);

    try {
      const res = await fetch("/api/inscripcion/courtesy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: clean }),
      });
      const json = (await res.json()) as {
        valid?: boolean;
        code?: string;
        error?: string;
      };
      if (!res.ok || !json.valid || !json.code) {
        setValidatedCourtesy(null);
        setCourtesyMessage(json.error ?? "Código inválido o agotado.");
        return;
      }
      setValidatedCourtesy(json.code);
      setCourtesyMessage("Código válido: tu inscripción es de cortesía (no requiere pago).");
    } catch {
      setCourtesyMessage("No se pudo validar el código en este momento.");
    } finally {
      setCheckingCourtesy(false);
    }
  }

  async function handleReceiptFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setFormError(null);
    setCompressionInfo(null);
    setUploadingReceipt(true);

    try {
      const compressed = await compressReceiptFile(selected);
      if (compressed.wasCompressed) {
        const savedPct = Math.max(
          0,
          Math.round(
            (1 - compressed.compressedSize / Math.max(1, compressed.originalSize)) *
              100,
          ),
        );
        setCompressionInfo(
          `Optimizado: ${formatBytes(compressed.originalSize)} → ${formatBytes(compressed.compressedSize)} (−${savedPct}%)`,
        );
      } else {
        setCompressionInfo(`PDF listo (${formatBytes(compressed.compressedSize)})`);
      }

      const uploaded = await startUpload([compressed.file]);
      const first = uploaded?.[0];
      if (!first) {
        throw new Error("No se recibió respuesta del servidor de archivos.");
      }

      setReceiptUrl(first.ufsUrl);
      setReceiptKey(first.key);
      setReceiptMime(compressed.file.type);
    } catch (error) {
      setReceiptUrl("");
      setReceiptKey("");
      setReceiptMime("");
      setCompressionInfo(null);
      setFormError(
        error instanceof Error
          ? error.message
          : "No se pudo subir el comprobante. Intenta de nuevo.",
      );
    } finally {
      setUploadingReceipt(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!validatedCourtesy) {
      if (paymentRef.trim().length < 4) {
        setFormError("Ingresa el número de referencia del Pago Móvil.");
        return;
      }
      if (!receiptUrl || !receiptKey) {
        setFormError("Debes subir la captura o PDF de tu comprobante de pago.");
        return;
      }
    }

    if (!acceptedHealth || !acceptedRules || !acceptedData) {
      setFormError("Debes marcar las tres casillas obligatorias para finalizar.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inscripcion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          website,
          fullName,
          documentId,
          birthDate,
          sex,
          phone,
          email,
          state: stateName,
          municipality,
          club,
          bloodType,
          medicalNotes,
          emergencyName,
          emergencyPhone,
          guardianName,
          guardianDocument,
          guardianPhone,
          guardianAuthorized,
          courtesyCode: validatedCourtesy ?? "",
          paymentRef: validatedCourtesy ? "" : paymentRef,
          paymentDate: validatedCourtesy ? "" : paymentDate,
          receiptUrl: validatedCourtesy ? "" : receiptUrl,
          receiptKey: validatedCourtesy ? "" : receiptKey,
          receiptMime: validatedCourtesy ? "" : receiptMime,
          acceptedHealth,
          acceptedRules,
          acceptedData,
        }),
      });

      const json = (await res.json()) as Partial<SuccessState> & {
        error?: string;
      };

      if (!res.ok || !json.code || !json.status || !json.category) {
        setFormError(json.error ?? "No se pudo completar la inscripción.");
        return;
      }

      setSuccess({
        code: json.code,
        documentId,
        status: json.status,
        category: json.category,
        dorsal: json.dorsal ?? null,
        isCourtesy: Boolean(json.isCourtesy),
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormError("Error de conexión al enviar tu inscripción. Intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
      {/* Control segmentado iOS */}
      <div className="grid grid-cols-2 rounded-full bg-[#14235C]/8 p-1">
        <button
          type="button"
          onClick={() => setTab("register")}
          className={`rounded-full py-2.5 text-sm font-bold transition ${
            tab === "register"
              ? "bg-white text-[#14235C] shadow-sm"
              : "text-[#14235C]/70 hover:text-[#14235C]"
          }`}
        >
          Inscribirme
        </button>
        <button
          type="button"
          onClick={() => setTab("status")}
          className={`rounded-full py-2.5 text-sm font-bold transition ${
            tab === "status"
              ? "bg-white text-[#14235C] shadow-sm"
              : "text-[#14235C]/70 hover:text-[#14235C]"
          }`}
        >
          Consultar estado
        </button>
      </div>

      {tab === "status" ? (
        <div className="mt-6">
          <StatusLookup
            initialDocumentId={success?.documentId ?? ""}
            initialCode={success?.code ?? ""}
          />
        </div>
      ) : success ? (
        <div className="mt-6 rounded-[28px] bg-white p-7 text-center shadow-sm ring-1 ring-[#14235C]/8 sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl font-extrabold text-emerald-700">
            ✓
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#14235C]">
            ¡Inscripción registrada!
          </h1>
          <p className="mt-2 text-sm text-[#14235C]/75">
            Guarda tu código de inscripción para consultar el estado de tu
            participación.
          </p>

          <div className="mt-6 rounded-[24px] bg-[#14235C] p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-widest text-[#1FB5D6]">
              Código de inscripción
            </p>
            <p className="mt-1 text-3xl font-extrabold tracking-widest">
              {success.code}
            </p>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(success.code);
                setCopiedCode(true);
                setTimeout(() => setCopiedCode(false), 2000);
              }}
              className="mt-3 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
            >
              {copiedCode ? "Código copiado" : "Copiar código"}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
            <div className="rounded-2xl bg-[#F5F5F7] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#14235C]/60">
                Estado
              </p>
              <p className="mt-1 text-sm font-bold text-[#14235C]">
                {success.status === "APPROVED"
                  ? "Aprobado (Cortesía)"
                  : "Pago por verificar"}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F5F5F7] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#14235C]/60">
                Dorsal
              </p>
              <p className="mt-1 text-sm font-bold text-[#14235C]">
                {success.dorsal ?? "Se asigna al aprobar el pago"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTab("status")}
            className="mt-6 w-full rounded-full bg-[#F26A1B] py-3.5 text-sm font-bold text-white shadow-md shadow-[#F26A1B]/25 transition-transform hover:bg-[#dc5b11] active:scale-95"
          >
            Consultar estado con cédula y código
          </button>
        </div>
      ) : (
        <div className="mt-6">
          {configError && (
            <div className="mb-4 rounded-2xl bg-amber-50 p-4 text-sm font-medium text-amber-800 ring-1 ring-amber-200">
              {configError}
            </div>
          )}

          {config && !config.registrationsOpen && (
            <div className="mb-4 rounded-2xl bg-red-50 p-5 text-center text-sm font-bold text-red-700">
              Las inscripciones se encuentran cerradas temporalmente por el
              comité organizador.
            </div>
          )}

          {config && config.remainingSpots <= 0 && (
            <div className="mb-4 rounded-2xl bg-red-50 p-5 text-center text-sm font-bold text-red-700">
              Cupo completo: se alcanzaron los {config.maxCapacity} participantes.
            </div>
          )}

          {/* Barra de progreso */}
          <div className="mb-6 rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-[#14235C]/8">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#14235C]/65">
              <span>Paso {step} de 3</span>
              <span>
                {step === 1
                  ? "Datos personales"
                  : step === 2
                    ? "Salud y emergencia"
                    : "Pago y confirmación"}
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#14235C]/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#1FB5D6] to-[#F26A1B] transition-all duration-300"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
            {config && (
              <p className="mt-3 text-xs font-medium text-[#14235C]/65">
                Cupos disponibles:{" "}
                <strong className="text-[#14235C]">
                  {config.remainingSpots} de {config.maxCapacity}
                </strong>
              </p>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-[#14235C]/8 sm:p-8"
          >
            {/* Campo honeypot anti-bots */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            {step === 1 && (
              <div className="space-y-4">
                <h1 className="text-xl font-extrabold text-[#14235C]">
                  1. Datos personales
                </h1>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                    Nombres y apellidos *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ej. María Fernanda Pérez"
                    className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                      Cédula o pasaporte *
                    </label>
                    <input
                      type="text"
                      required
                      value={documentId}
                      onChange={(e) => setDocumentId(e.target.value)}
                      placeholder="Ej. V-24123456"
                      className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                      Fecha de nacimiento *
                    </label>
                    <input
                      type="date"
                      required
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                    Sexo *
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-2xl bg-[#F5F5F7] p-1">
                    {(["FEMENINO", "MASCULINO"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSex(option)}
                        className={`rounded-xl py-2.5 text-sm font-bold transition ${
                          sex === option
                            ? "bg-[#14235C] text-white shadow-sm"
                            : "text-[#14235C]/70"
                        }`}
                      >
                        {option === "FEMENINO" ? "Femenino" : "Masculino"}
                      </button>
                    ))}
                  </div>
                </div>

                {ageAtEvent != null && (
                  <div
                    className={`rounded-2xl px-4 py-3 text-xs font-semibold ${
                      ageAtEvent < EVENT_CONFIG.minAge
                        ? "bg-red-50 text-red-700"
                        : "bg-[#1FB5D6]/15 text-[#0e7c96]"
                    }`}
                  >
                    {ageAtEvent < EVENT_CONFIG.minAge ? (
                      <>
                        Edad al 31/01/2027: {ageAtEvent} años (mínimo requerido:{" "}
                        {EVENT_CONFIG.minAge} años).
                      </>
                    ) : (
                      <>
                        Edad al 31/01/2027: <strong>{ageAtEvent} años</strong> ·
                        Categoría asignada:{" "}
                        <strong>
                          {computedCategory
                            ? CATEGORY_LABELS[computedCategory]
                            : ""}
                        </strong>
                      </>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                      Teléfono (WhatsApp) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ej. 0412-1234567"
                      className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                      Correo electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                      Estado de residencia *
                    </label>
                    <input
                      type="text"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                      Municipio *
                    </label>
                    <input
                      type="text"
                      required
                      value={municipality}
                      onChange={(e) => setMunicipality(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                    Club o equipo (opcional)
                  </label>
                  <input
                    type="text"
                    value={club}
                    onChange={(e) => setClub(e.target.value)}
                    placeholder="Nombre de tu club o independiente"
                    className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h1 className="text-xl font-extrabold text-[#14235C]">
                  2. Salud y contacto de emergencia
                </h1>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                    Tipo de sangre *
                  </label>
                  <select
                    value={bloodType}
                    onChange={(e) =>
                      setBloodType(
                        e.target.value as (typeof BLOOD_TYPES)[number],
                      )
                    }
                    className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                  >
                    {BLOOD_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                    Condición médica, alergias o medicamentos (opcional)
                  </label>
                  <textarea
                    rows={3}
                    value={medicalNotes}
                    onChange={(e) => setMedicalNotes(e.target.value)}
                    placeholder="Indica si padeces asma, hipertensión, alergias o tomas algún medicamento"
                    className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                      Nombre contacto de emergencia *
                    </label>
                    <input
                      type="text"
                      required
                      value={emergencyName}
                      onChange={(e) => setEmergencyName(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                      Teléfono de emergencia *
                    </label>
                    <input
                      type="tel"
                      required
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                    />
                  </div>
                </div>

                {isMinor && (
                  <div className="mt-4 space-y-4 rounded-[22px] border border-[#F5A623]/40 bg-[#F5A623]/10 p-5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#9a6204]">
                      Menor de 18 años: autorización obligatoria del representante
                    </p>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                        Nombre del representante *
                      </label>
                      <input
                        type="text"
                        required
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-white px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6]"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                          Cédula del representante *
                        </label>
                        <input
                          type="text"
                          required
                          value={guardianDocument}
                          onChange={(e) => setGuardianDocument(e.target.value)}
                          className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-white px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                          Teléfono del representante *
                        </label>
                        <input
                          type="tel"
                          required
                          value={guardianPhone}
                          onChange={(e) => setGuardianPhone(e.target.value)}
                          className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-white px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6]"
                        />
                      </div>
                    </div>
                    <label className="flex items-start gap-3 text-xs font-medium leading-relaxed text-[#14235C]">
                      <input
                        type="checkbox"
                        checked={guardianAuthorized}
                        onChange={(e) => setGuardianAuthorized(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-[#F26A1B]"
                      />
                      <span>
                        Autorizo expresamente la participación del menor en la{" "}
                        {EVENT_CONFIG.name}.
                      </span>
                    </label>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h1 className="text-xl font-extrabold text-[#14235C]">
                  3. Pago y confirmación
                </h1>

                {/* Código de cortesía opcional */}
                <div className="rounded-2xl bg-[#F5F5F7] p-4">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                    Código de cortesía (opcional)
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={courtesyInput}
                      onChange={(e) => {
                        setCourtesyInput(e.target.value.toUpperCase());
                        if (validatedCourtesy) {
                          setValidatedCourtesy(null);
                          setCourtesyMessage(null);
                        }
                      }}
                      placeholder="Si tienes un código, ingrésalo aquí"
                      className="w-full rounded-xl border border-[#14235C]/15 bg-white px-3.5 py-2.5 text-sm font-semibold uppercase text-[#14235C] outline-none focus:border-[#1FB5D6]"
                    />
                    <button
                      type="button"
                      onClick={handleValidateCourtesy}
                      disabled={checkingCourtesy}
                      className="shrink-0 rounded-xl bg-[#14235C] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1e337f] disabled:opacity-60"
                    >
                      {checkingCourtesy ? "..." : "Aplicar"}
                    </button>
                  </div>
                  {courtesyMessage && (
                    <p
                      className={`mt-2 text-xs font-semibold ${
                        validatedCourtesy ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {courtesyMessage}
                    </p>
                  )}
                </div>

                {!validatedCourtesy && (
                  <>
                    {/* Monto y datos de Pago Móvil */}
                    <div className="rounded-[24px] bg-[#14235C] p-5 text-white">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#1FB5D6]">
                            Monto de inscripción
                          </p>
                          <p className="mt-1 text-2xl font-extrabold">
                            $2 USD · Bs. {amountVesDisplay}
                          </p>
                        </div>
                        {config && (
                          <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/80">
                            Tasa BCV: {config.bcvRate.toFixed(2)} (
                            {new Date(config.bcvRateDate).toLocaleDateString(
                              "es-VE",
                            )}
                            )
                          </span>
                        )}
                      </div>

                      <div className="mt-4 space-y-1.5 rounded-2xl bg-white/10 p-4 text-xs sm:text-sm">
                        <p className="font-bold text-[#F5A623]">
                          Datos de Pago Móvil
                        </p>
                        <p>
                          <span className="text-white/70">Banco:</span>{" "}
                          <strong>
                            {config?.paymentBank ??
                              EVENT_CONFIG.defaultPaymentInfo.bank}
                          </strong>
                        </p>
                        <p>
                          <span className="text-white/70">Teléfono:</span>{" "}
                          <strong>
                            {config?.paymentPhone ??
                              EVENT_CONFIG.defaultPaymentInfo.phone}
                          </strong>
                        </p>
                        <p>
                          <span className="text-white/70">Cédula / RIF:</span>{" "}
                          <strong>
                            {config?.paymentIdNumber ??
                              EVENT_CONFIG.defaultPaymentInfo.idNumber}
                          </strong>
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                          Número de referencia *
                        </label>
                        <input
                          type="text"
                          required
                          value={paymentRef}
                          onChange={(e) => setPaymentRef(e.target.value)}
                          placeholder="Últimos dígitos o ref. completa"
                          className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                          Fecha del pago *
                        </label>
                        <input
                          type="date"
                          required
                          value={paymentDate}
                          onChange={(e) => setPaymentDate(e.target.value)}
                          className="mt-1.5 w-full rounded-2xl border border-[#14235C]/15 bg-[#F5F5F7] px-4 py-3 text-sm font-medium text-[#14235C] outline-none focus:border-[#1FB5D6] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#14235C]/70">
                        Comprobante de pago (imagen o PDF, máx. 5 MB) *
                      </label>
                      <div className="mt-1.5 rounded-2xl border-2 border-dashed border-[#14235C]/20 bg-[#F5F5F7] p-4 text-center">
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={handleReceiptFileChange}
                          disabled={uploadingReceipt}
                          className="block w-full text-xs font-medium text-[#14235C] file:mr-3 file:rounded-full file:border-0 file:bg-[#14235C] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-[#1e337f]"
                        />
                        <p className="mt-2 text-[11px] text-[#14235C]/65">
                          Las capturas se comprimen automáticamente en tu
                          teléfono para ahorrar datos y cargar más rápido.
                        </p>
                        {uploadingReceipt && (
                          <p className="mt-2 text-xs font-bold text-[#F26A1B]">
                            Comprimiendo y subiendo comprobante...
                          </p>
                        )}
                        {compressionInfo && receiptUrl && (
                          <p className="mt-2 text-xs font-bold text-emerald-700">
                            ✓ Comprobante cargado · {compressionInfo}
                          </p>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* Casillas legales obligatorias */}
                <div className="space-y-3 rounded-2xl bg-[#F5F5F7] p-4 text-xs leading-relaxed text-[#14235C]/85">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={acceptedHealth}
                      onChange={(e) => setAcceptedHealth(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#F26A1B]"
                    />
                    <span>{EVENT_CONFIG.legalTexts.healthAndWaiver}</span>
                  </label>
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={acceptedRules}
                      onChange={(e) => setAcceptedRules(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#F26A1B]"
                    />
                    <span>{EVENT_CONFIG.legalTexts.rules}</span>
                  </label>
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={acceptedData}
                      onChange={(e) => setAcceptedData(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#F26A1B]"
                    />
                    <span>{EVENT_CONFIG.legalTexts.dataAndImage}</span>
                  </label>
                </div>
              </div>
            )}

            {formError && (
              <div className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {formError}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setStep((prev) => (prev === 3 ? 2 : 1));
                  }}
                  className="rounded-full border border-[#14235C]/20 px-6 py-3 text-sm font-bold text-[#14235C] transition hover:bg-[#F5F5F7]"
                >
                  Atrás
                </button>
              ) : (
                <span />
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={
                    Boolean(config && (!config.registrationsOpen || config.remainingSpots <= 0))
                  }
                  className="rounded-full bg-[#F26A1B] px-7 py-3 text-sm font-bold text-white shadow-md shadow-[#F26A1B]/25 transition-transform hover:bg-[#dc5b11] active:scale-95 disabled:opacity-50"
                >
                  Continuar
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    uploadingReceipt ||
                    Boolean(config && (!config.registrationsOpen || config.remainingSpots <= 0))
                  }
                  className="rounded-full bg-[#F26A1B] px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-[#F26A1B]/25 transition-transform hover:bg-[#dc5b11] active:scale-95 disabled:opacity-50"
                >
                  {submitting ? "Enviando..." : "Finalizar inscripción"}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
