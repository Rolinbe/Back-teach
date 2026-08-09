-- CreateEnum
CREATE TYPE "AnnonceType" AS ENUM ('ANNONCE', 'RESSOURCE');

-- CreateEnum
CREATE TYPE "DisponibiliteStatut" AS ENUM ('LIBRE', 'OCCUPE');

-- CreateTable
CREATE TABLE "annonces" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "mentorId" UUID NOT NULL,
    "formationId" UUID,
    "titre" TEXT NOT NULL,
    "contenu" TEXT NOT NULL,
    "type" "AnnonceType" NOT NULL DEFAULT 'ANNONCE',
    "lien" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "annonces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disponibilites" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "mentorId" UUID NOT NULL,
    "date" DATE NOT NULL,
    "heureDebut" TEXT NOT NULL,
    "heureFin" TEXT NOT NULL,
    "statut" "DisponibiliteStatut" NOT NULL DEFAULT 'LIBRE',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "disponibilites_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "annonces_mentorId_idx" ON "annonces"("mentorId");

-- CreateIndex
CREATE INDEX "annonces_formationId_idx" ON "annonces"("formationId");

-- CreateIndex
CREATE INDEX "disponibilites_mentorId_idx" ON "disponibilites"("mentorId");

-- CreateIndex
CREATE INDEX "disponibilites_date_idx" ON "disponibilites"("date");

-- AddForeignKey
ALTER TABLE "annonces" ADD CONSTRAINT "annonces_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "annonces" ADD CONSTRAINT "annonces_formationId_fkey" FOREIGN KEY ("formationId") REFERENCES "formations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disponibilites" ADD CONSTRAINT "disponibilites_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
