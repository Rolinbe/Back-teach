-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'MENTOR', 'ABONNE');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('ACTIF', 'SUSPENDU', 'BLOQUE', 'INACTIF');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "pseudo" TEXT,
    "telephone" TEXT,
    "adresse" TEXT NOT NULL,
    "cin" TEXT NOT NULL,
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

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_pseudo_key" ON "users"("pseudo");

-- CreateIndex
CREATE UNIQUE INDEX "users_cin_key" ON "users"("cin");
