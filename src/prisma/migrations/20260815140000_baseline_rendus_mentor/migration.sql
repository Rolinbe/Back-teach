-- Baseline des objets déjà présents en base sans migration associée
-- (créés hors Prisma Migrate) : enum RenduStatut, table rendus,
-- colonne modules.validationHumaine, colonne users.mentorId.

-- CreateEnum
CREATE TYPE "RenduStatut" AS ENUM ('SOUMIS', 'CORRIGE');

-- AlterTable
ALTER TABLE "modules" ADD COLUMN     "validationHumaine" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "quizs" ALTER COLUMN "seuilReussite" SET DEFAULT 70;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "mentorId" UUID;

-- CreateTable
CREATE TABLE "rendus" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "lien" TEXT,
    "apprenantId" UUID NOT NULL,
    "mentorId" UUID NOT NULL,
    "consigneId" UUID,
    "formationId" UUID,
    "statut" "RenduStatut" NOT NULL DEFAULT 'SOUMIS',
    "note" DOUBLE PRECISION,
    "feedback" TEXT,
    "dateSoumission" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateCorrection" TIMESTAMPTZ(6),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rendus_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "rendus_apprenant_idx" ON "rendus"("apprenantId");

-- CreateIndex
CREATE INDEX "rendus_mentor_idx" ON "rendus"("mentorId");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_mentorid_fkey" FOREIGN KEY ("mentorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rendus" ADD CONSTRAINT "rendus_apprenantId_fkey" FOREIGN KEY ("apprenantId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rendus" ADD CONSTRAINT "rendus_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rendus" ADD CONSTRAINT "rendus_consigneId_fkey" FOREIGN KEY ("consigneId") REFERENCES "consignes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rendus" ADD CONSTRAINT "rendus_formationId_fkey" FOREIGN KEY ("formationId") REFERENCES "formations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
