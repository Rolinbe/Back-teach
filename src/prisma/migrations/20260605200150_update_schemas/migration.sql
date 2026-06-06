/*
  Warnings:

  - The primary key for the `cours` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `cours` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `enrollments` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `enrollments` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `formations` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `formations` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `modules` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `modules` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `progressions` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `dureeFormationMin` on the `progressions` table. All the data in the column will be lost.
  - The `id` column on the `progressions` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `enrollmentId` column on the `progressions` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `refresh_tokens` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `refresh_tokens` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `supports` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `supports` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `users` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `users` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `moduleId` on the `cours` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `enrollments` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `formationId` on the `enrollments` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `formationId` on the `modules` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `progressions` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `formationId` on the `progressions` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `refresh_tokens` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `coursId` on the `supports` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED');

-- AlterEnum
ALTER TYPE "EnrollmentStatus" ADD VALUE 'SUSPENDED';

-- DropForeignKey
ALTER TABLE "cours" DROP CONSTRAINT "cours_moduleId_fkey";

-- DropForeignKey
ALTER TABLE "enrollments" DROP CONSTRAINT "enrollments_formationId_fkey";

-- DropForeignKey
ALTER TABLE "enrollments" DROP CONSTRAINT "enrollments_userId_fkey";

-- DropForeignKey
ALTER TABLE "modules" DROP CONSTRAINT "modules_formationId_fkey";

-- DropForeignKey
ALTER TABLE "progressions" DROP CONSTRAINT "progressions_enrollmentId_fkey";

-- DropForeignKey
ALTER TABLE "progressions" DROP CONSTRAINT "progressions_formationId_fkey";

-- DropForeignKey
ALTER TABLE "progressions" DROP CONSTRAINT "progressions_userId_fkey";

-- DropForeignKey
ALTER TABLE "refresh_tokens" DROP CONSTRAINT "refresh_tokens_userId_fkey";

-- DropForeignKey
ALTER TABLE "supports" DROP CONSTRAINT "supports_coursId_fkey";

-- AlterTable
ALTER TABLE "cours" DROP CONSTRAINT "cours_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
DROP COLUMN "moduleId",
ADD COLUMN     "moduleId" UUID NOT NULL,
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMPTZ(6),
ADD CONSTRAINT "cours_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "enrollments" DROP CONSTRAINT "enrollments_pkey",
ADD COLUMN     "amountPaid" DOUBLE PRECISION,
ADD COLUMN     "certificateIssued" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "certificateUrl" TEXT,
ADD COLUMN     "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "currency" TEXT DEFAULT 'Ar',
ADD COLUMN     "lastAccessedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "paymentMethod" TEXT,
ADD COLUMN     "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "progressPercent" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "suspendedAt" TIMESTAMPTZ(6),
ADD COLUMN     "suspendedReason" TEXT,
ADD COLUMN     "transactionId" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
DROP COLUMN "userId",
ADD COLUMN     "userId" UUID NOT NULL,
DROP COLUMN "formationId",
ADD COLUMN     "formationId" UUID NOT NULL,
ALTER COLUMN "enrolledAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "expiresAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "completedAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "cancelledAt" SET DATA TYPE TIMESTAMPTZ(6),
ADD CONSTRAINT "enrollments_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "formations" DROP CONSTRAINT "formations_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
ALTER COLUMN "objectifs" SET DEFAULT ARRAY[]::TEXT[],
ALTER COLUMN "dateValidation" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMPTZ(6),
ADD CONSTRAINT "formations_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "modules" DROP CONSTRAINT "modules_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
DROP COLUMN "formationId",
ADD COLUMN     "formationId" UUID NOT NULL,
ALTER COLUMN "prerequisIds" SET DEFAULT ARRAY[]::TEXT[],
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMPTZ(6),
ADD CONSTRAINT "modules_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "progressions" DROP CONSTRAINT "progressions_pkey",
DROP COLUMN "dureeFormationMin",
ADD COLUMN     "dateDerniereActivite" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "dateValidationMentor" TIMESTAMPTZ(6),
ADD COLUMN     "tempsTotalPasse" INTEGER NOT NULL DEFAULT 0,
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
DROP COLUMN "userId",
ADD COLUMN     "userId" UUID NOT NULL,
DROP COLUMN "formationId",
ADD COLUMN     "formationId" UUID NOT NULL,
ALTER COLUMN "dateDebut" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "dateFin" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "coursProgressions" SET DEFAULT '{}',
DROP COLUMN "enrollmentId",
ADD COLUMN     "enrollmentId" UUID,
ADD CONSTRAINT "progressions_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "refresh_tokens" DROP CONSTRAINT "refresh_tokens_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
DROP COLUMN "userId",
ADD COLUMN     "userId" UUID NOT NULL,
ALTER COLUMN "expiresAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "revokedAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "lastUsedAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMPTZ(6),
ADD CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "supports" DROP CONSTRAINT "supports_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMPTZ(6),
DROP COLUMN "coursId",
ADD COLUMN     "coursId" UUID NOT NULL,
ADD CONSTRAINT "supports_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "users" DROP CONSTRAINT "users_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
ALTER COLUMN "emailVerifExpires" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "resetPassExpires" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "dateNaissance" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "derniereConnexion" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "derniereActivite" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "lockUntil" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMPTZ(6),
ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMPTZ(6),
ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id");

-- CreateIndex
CREATE INDEX "cours_moduleId_idx" ON "cours"("moduleId");

-- CreateIndex
CREATE INDEX "enrollments_userId_idx" ON "enrollments"("userId");

-- CreateIndex
CREATE INDEX "enrollments_formationId_idx" ON "enrollments"("formationId");

-- CreateIndex
CREATE INDEX "enrollments_paymentStatus_idx" ON "enrollments"("paymentStatus");

-- CreateIndex
CREATE UNIQUE INDEX "enrollments_userId_formationId_key" ON "enrollments"("userId", "formationId");

-- CreateIndex
CREATE INDEX "modules_formationId_idx" ON "modules"("formationId");

-- CreateIndex
CREATE UNIQUE INDEX "progressions_enrollmentId_key" ON "progressions"("enrollmentId");

-- CreateIndex
CREATE INDEX "progressions_userId_idx" ON "progressions"("userId");

-- CreateIndex
CREATE INDEX "progressions_formationId_idx" ON "progressions"("formationId");

-- CreateIndex
CREATE INDEX "progressions_dateDerniereActivite_idx" ON "progressions"("dateDerniereActivite");

-- CreateIndex
CREATE INDEX "progressions_enrollmentId_idx" ON "progressions"("enrollmentId");

-- CreateIndex
CREATE INDEX "progressions_niveau_idx" ON "progressions"("niveau");

-- CreateIndex
CREATE UNIQUE INDEX "progressions_userId_formationId_key" ON "progressions"("userId", "formationId");

-- CreateIndex
CREATE INDEX "refresh_tokens_userId_idx" ON "refresh_tokens"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "supports_coursId_key" ON "supports"("coursId");

-- CreateIndex
CREATE INDEX "supports_coursId_idx" ON "supports"("coursId");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_pseudo_idx" ON "users"("pseudo");

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "modules" ADD CONSTRAINT "modules_formationId_fkey" FOREIGN KEY ("formationId") REFERENCES "formations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cours" ADD CONSTRAINT "cours_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "modules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supports" ADD CONSTRAINT "supports_coursId_fkey" FOREIGN KEY ("coursId") REFERENCES "cours"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_formationId_fkey" FOREIGN KEY ("formationId") REFERENCES "formations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progressions" ADD CONSTRAINT "progressions_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "enrollments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progressions" ADD CONSTRAINT "progressions_formationId_fkey" FOREIGN KEY ("formationId") REFERENCES "formations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progressions" ADD CONSTRAINT "progressions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
