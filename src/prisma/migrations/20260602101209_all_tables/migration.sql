-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'MENTOR', 'ABONNE', 'FORMATEUR', 'PEDAGOGIQUE');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('ACTIF', 'SUSPENDU', 'BLOQUE', 'INACTIF');

-- CreateEnum
CREATE TYPE "Volet" AS ENUM ('BUSINESS', 'FREELANCE');

-- CreateEnum
CREATE TYPE "EnrollmentStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'SUSPENDED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "FormationNiveau" AS ENUM ('DEBUTANT', 'INTERMEDIAIRE', 'AVANCE');

-- CreateEnum
CREATE TYPE "AccessLevel" AS ENUM ('FREE', 'PREMIUM', 'VIP');

-- CreateEnum
CREATE TYPE "SupportStatus" AS ENUM ('BROUILLON', 'PUBLIE', 'ARCHIVE');

-- CreateEnum
CREATE TYPE "FormationStatus" AS ENUM ('BROUILLON', 'EN_REVUE', 'PUBLIE', 'ARCHIVE', 'EN_MAINTENANCE', 'RECTIFIE');

-- CreateEnum
CREATE TYPE "TypeSupport" AS ENUM ('VIDEO', 'PDF', 'AUDIO', 'TEXTE', 'SLIDES', 'EXERCICE_PRATIQUE');

-- CreateEnum
CREATE TYPE "NiveauProgression" AS ENUM ('NON_DEMARRE', 'DEBUTANT', 'INTERMEDIAIRE', 'AVANCE', 'COMPLETE');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "pseudo" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "cin" TEXT,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'ABONNE',
    "statut" "AccountStatus" NOT NULL DEFAULT 'ACTIF',
    "emailVerifie" BOOLEAN NOT NULL DEFAULT false,
    "emailVerifToken" TEXT,
    "emailVerifExpires" TIMESTAMP(3),
    "resetPassToken" TEXT,
    "resetPassExpires" TIMESTAMP(3),
    "bio" VARCHAR(500),
    "photoUrl" TEXT,
    "dateNaissance" TIMESTAMP(3),
    "niveauGlobal" INTEGER NOT NULL DEFAULT 0,
    "noteMoyenne" DOUBLE PRECISION,
    "derniereConnexion" TIMESTAMP(3),
    "derniereActivite" TIMESTAMP(3),
    "loginAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "volet" "Volet" NOT NULL DEFAULT 'FREELANCE',

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "formations" (
    "id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "objectifs" TEXT[],
    "volet" "Volet" NOT NULL,
    "niveau" "FormationNiveau" NOT NULL DEFAULT 'DEBUTANT',
    "statut" "FormationStatus" NOT NULL DEFAULT 'BROUILLON',
    "dureeEstimee" INTEGER NOT NULL,
    "imageUrl" TEXT,
    "previewUrl" TEXT,
    "createurId" TEXT,
    "validateurId" TEXT,
    "dateValidation" TIMESTAMP(3),
    "totalInscrits" INTEGER NOT NULL DEFAULT 0,
    "noteMoyenne" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "formations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modules" (
    "id" TEXT NOT NULL,
    "formationId" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "ordre" INTEGER NOT NULL,
    "duree" INTEGER NOT NULL,
    "prerequisIds" TEXT[],
    "estGratuit" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "image" TEXT,

    CONSTRAINT "modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supports" (
    "id" TEXT NOT NULL,
    "moduleId" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "type" "TypeSupport" NOT NULL,
    "urlFichier" TEXT NOT NULL,
    "tailleMo" DOUBLE PRECISION,
    "dureeSecondes" INTEGER,
    "ordre" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "accessLevel" "AccessLevel" NOT NULL DEFAULT 'FREE',
    "description" TEXT,
    "isOfflineAllowed" BOOLEAN NOT NULL DEFAULT false,
    "isStreamable" BOOLEAN NOT NULL DEFAULT false,
    "mimeType" TEXT,
    "statut" "SupportStatus" NOT NULL DEFAULT 'PUBLIE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "supports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "progressions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "formationId" TEXT NOT NULL,
    "pourcentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "niveau" "NiveauProgression" NOT NULL DEFAULT 'NON_DEMARRE',
    "validationMentor" BOOLEAN NOT NULL DEFAULT false,
    "dateDebut" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateFin" TIMESTAMP(3),
    "dureeFormationMin" INTEGER NOT NULL,
    "modules" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "progressions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_pseudo_key" ON "users"("pseudo");

-- CreateIndex
CREATE UNIQUE INDEX "users_cin_key" ON "users"("cin");

-- CreateIndex
CREATE INDEX "modules_formationId_idx" ON "modules"("formationId");

-- CreateIndex
CREATE INDEX "supports_moduleId_idx" ON "supports"("moduleId");

-- CreateIndex
CREATE INDEX "supports_statut_idx" ON "supports"("statut");

-- CreateIndex
CREATE INDEX "supports_type_idx" ON "supports"("type");

-- CreateIndex
CREATE INDEX "progressions_userId_idx" ON "progressions"("userId");

-- CreateIndex
CREATE INDEX "progressions_formationId_idx" ON "progressions"("formationId");

-- AddForeignKey
ALTER TABLE "modules" ADD CONSTRAINT "modules_formationId_fkey" FOREIGN KEY ("formationId") REFERENCES "formations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supports" ADD CONSTRAINT "supports_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "modules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progressions" ADD CONSTRAINT "progressions_formationId_fkey" FOREIGN KEY ("formationId") REFERENCES "formations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
