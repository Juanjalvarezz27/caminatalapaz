export interface AdminRegistration {
  id: string;
  code: string;
  fullName: string;
  documentId: string;
  birthDate: string;
  ageAtEvent: number;
  sex: "FEMENINO" | "MASCULINO";
  category: "LIBRE_FEMENINO" | "LIBRE_MASCULINO" | "ADULTOS_MAYORES";
  phone: string;
  email: string;
  state: string;
  municipality: string;
  club: string | null;
  bloodType: string;
  medicalNotes: string | null;
  emergencyName: string;
  emergencyPhone: string;
  guardianName: string | null;
  guardianDocument: string | null;
  guardianPhone: string | null;
  guardianAuthorized: boolean;
  isCourtesy: boolean;
  courtesyCode: { code: string } | null;
  amountUsd: number;
  amountVes: number | null;
  bcvRateUsed: number | null;
  paymentRef: string | null;
  paymentDate: string | null;
  receiptUrl: string | null;
  receiptMime: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  rejectionReason: string | null;
  dorsal: number | null;
  deliveredAt: string | null;
  deliveredBy: { name: string; username: string } | null;
  isManual: boolean;
  createdAt: string;
}

export interface AdminSettings {
  bcvRate: number;
  bcvRateDate: string;
  paymentBank: string;
  paymentPhone: string;
  paymentIdNumber: string;
  registrationsOpen: boolean;
}

export interface AdminCourtesyCode {
  id: string;
  code: string;
  description: string | null;
  maxUses: number;
  usedCount: number;
  active: boolean;
}

export interface AdminSponsor {
  id: string;
  name: string;
  tier: "PREMIUM" | "ORO" | "PLATA" | "BRONZE";
  logoUrl: string;
  websiteUrl: string | null;
  active: boolean;
}

export interface AdminUserItem {
  id: string;
  username: string;
  name: string;
  active: boolean;
}

export interface DashboardData {
  summary: {
    maxCapacity: number | null;
    activeTotal: number;
    remainingSpots: number | null;
    approved: number;
    pending: number;
    rejected: number;
    cancelled: number;
    delivered: number;
    undeliveredAssigned: number;
    byCategory: {
      LIBRE_MASCULINO: number;
      LIBRE_FEMENINO: number;
      ADULTOS_MAYORES: number;
    };
    bySex: {
      MASCULINO: number;
      FEMENINO: number;
    };
  };
  registrations: AdminRegistration[];
  settings: AdminSettings;
  courtesyCodes: AdminCourtesyCode[];
  sponsors: AdminSponsor[];
  admins: AdminUserItem[];
  syncedAt: string;
}

export type AdminDashboardData = DashboardData;

export const CATEGORY_LABEL: Record<AdminRegistration["category"], string> = {
  LIBRE_MASCULINO: "Libre Masc.",
  LIBRE_FEMENINO: "Libre Fem.",
  ADULTOS_MAYORES: "Adultos Mayores (51+)",
};

export const STATUS_LABEL: Record<AdminRegistration["status"], string> = {
  PENDING: "Inscrito",
  APPROVED: "Inscrito",
  REJECTED: "Anulado",
  CANCELLED: "Anulado",
};

export const CATEGORY_SHORT = CATEGORY_LABEL;
export const STATUS_LABELS = STATUS_LABEL;
