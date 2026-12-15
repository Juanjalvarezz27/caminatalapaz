-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Sex" AS ENUM ('FEMENINO', 'MASCULINO');

-- CreateEnum
CREATE TYPE "Category" AS ENUM ('LIBRE_FEMENINO', 'LIBRE_MASCULINO', 'ADULTOS_MAYORES');

-- CreateEnum
CREATE TYPE "RegistrationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "SponsorTier" AS ENUM ('PREMIUM', 'ORO', 'PLATA', 'BRONZE');

-- CreateEnum
CREATE TYPE "DeliveryAction" AS ENUM ('DELIVERED', 'REVERTED');

-- CreateTable
CREATE TABLE "EventSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "bcvRate" DECIMAL(12,4) NOT NULL,
    "bcvRateDate" TIMESTAMP(3) NOT NULL,
    "paymentBank" TEXT NOT NULL,
    "paymentPhone" TEXT NOT NULL,
    "paymentIdNumber" TEXT NOT NULL,
    "registrationsOpen" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CourtesyCode" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "maxUses" INTEGER NOT NULL DEFAULT 1,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CourtesyCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sponsor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tier" "SponsorTier" NOT NULL,
    "logoUrl" TEXT NOT NULL,
    "logoKey" TEXT,
    "websiteUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Sponsor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Registration" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "birthDate" DATE NOT NULL,
    "ageAtEvent" INTEGER NOT NULL,
    "sex" "Sex" NOT NULL,
    "category" "Category" NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "municipality" TEXT NOT NULL,
    "club" TEXT,
    "bloodType" TEXT NOT NULL,
    "medicalNotes" TEXT,
    "emergencyName" TEXT NOT NULL,
    "emergencyPhone" TEXT NOT NULL,
    "guardianName" TEXT,
    "guardianDocument" TEXT,
    "guardianPhone" TEXT,
    "guardianAuthorized" BOOLEAN NOT NULL DEFAULT false,
    "isCourtesy" BOOLEAN NOT NULL DEFAULT false,
    "courtesyCodeId" TEXT,
    "amountUsd" DECIMAL(8,2) NOT NULL,
    "amountVes" DECIMAL(14,2),
    "bcvRateUsed" DECIMAL(12,4),
    "paymentRef" TEXT,
    "paymentDate" DATE,
    "receiptUrl" TEXT,
    "receiptKey" TEXT,
    "receiptMime" TEXT,
    "acceptedTerms" BOOLEAN NOT NULL DEFAULT true,
    "status" "RegistrationStatus" NOT NULL DEFAULT 'PENDING',
    "rejectionReason" TEXT,
    "dorsal" INTEGER,
    "deliveredAt" TIMESTAMP(3),
    "deliveredById" TEXT,
    "isManual" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Registration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliveryLog" (
    "id" TEXT NOT NULL,
    "registrationId" TEXT NOT NULL,
    "action" "DeliveryAction" NOT NULL,
    "adminUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeliveryLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_username_key" ON "AdminUser"("username");

-- CreateIndex
CREATE UNIQUE INDEX "CourtesyCode_code_key" ON "CourtesyCode"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Registration_code_key" ON "Registration"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Registration_documentId_key" ON "Registration"("documentId");

-- CreateIndex
CREATE UNIQUE INDEX "Registration_dorsal_key" ON "Registration"("dorsal");

-- CreateIndex
CREATE INDEX "Registration_status_idx" ON "Registration"("status");

-- CreateIndex
CREATE INDEX "Registration_category_idx" ON "Registration"("category");

-- CreateIndex
CREATE INDEX "DeliveryLog_registrationId_idx" ON "DeliveryLog"("registrationId");

-- AddForeignKey
ALTER TABLE "Registration" ADD CONSTRAINT "Registration_courtesyCodeId_fkey" FOREIGN KEY ("courtesyCodeId") REFERENCES "CourtesyCode"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Registration" ADD CONSTRAINT "Registration_deliveredById_fkey" FOREIGN KEY ("deliveredById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryLog" ADD CONSTRAINT "DeliveryLog_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "Registration"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryLog" ADD CONSTRAINT "DeliveryLog_adminUserId_fkey" FOREIGN KEY ("adminUserId") REFERENCES "AdminUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Garantiza en base de datos que los dorsales sean enteros desde 000 en adelante sin límite superior
ALTER TABLE "Registration"
  ADD CONSTRAINT "Registration_dorsal_range_check"
  CHECK ("dorsal" IS NULL OR "dorsal" >= 0);
