-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'MENTOR', 'ABONNE', 'FORMATEUR', 'PEDAGOGIQUE');

-- CreateEnum
CREATE TYPE "ValidationReason" AS ENUM ('INCOMPLETE_CONTENT', 'MISSING_MODULES', 'TECHNICAL_ISSUE', 'PEDAGOGICAL_REVIEW', 'OTHER');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('ACTIF', 'SUSPENDU', 'BLOQUE', 'INACTIF');

-- CreateEnum
CREATE TYPE "Volet" AS ENUM ('BUSINESS', 'FREELANCE');

-- CreateEnum
CREATE TYPE "FormationNiveau" AS ENUM ('DEBUTANT', 'INTERMEDIAIRE', 'AVANCE');

-- CreateEnum
CREATE TYPE "FormationStatus" AS ENUM ('BROUILLON', 'EN_REVUE', 'PUBLIE', 'ARCHIVE', 'EN_MAINTENANCE', 'RECTIFIE');

-- CreateEnum
CREATE TYPE "TypeCours" AS ENUM ('THEORIQUE', 'PRATIQUE', 'QUIZ', 'PROJET');

-- CreateEnum
CREATE TYPE "TypeSupport" AS ENUM ('VIDEO', 'PDF', 'AUDIO', 'TEXTE', 'SLIDES', 'EXERCICE_PRATIQUE', 'PPT', 'PPTX');

-- CreateEnum
CREATE TYPE "AccessLevel" AS ENUM ('FREE', 'PREMIUM', 'VIP');

-- CreateEnum
CREATE TYPE "SupportStatus" AS ENUM ('BROUILLON', 'PUBLIE', 'ARCHIVE');

-- CreateEnum
CREATE TYPE "NiveauProgression" AS ENUM ('NON_DEMARRE', 'DEBUTANT', 'INTERMEDIAIRE', 'AVANCE', 'COMPLETE');

-- CreateEnum
CREATE TYPE "EnrollmentStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "NotificationPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'SENT', 'DELIVERED', 'READ', 'CLICKED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('REMINDER', 'WARNING', 'CELEBRATION', 'EXPIRATION', 'PROMOTION', 'SYSTEM', 'MENTOR', 'COMMUNITY', 'CERTIFICATE', 'PAYMENT');

-- CreateTable
CREATE TABLE "users" (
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
    "emailVerifExpires" TIMESTAMPTZ(6),
    "resetPassToken" TEXT,
    "resetPassExpires" TIMESTAMPTZ(6),
    "bio" VARCHAR(500),
    "photoUrl" TEXT,
    "dateNaissance" TIMESTAMPTZ(6),
    "niveauGlobal" INTEGER NOT NULL DEFAULT 0,
    "noteMoyenne" DOUBLE PRECISION,
    "derniereConnexion" TIMESTAMPTZ(6),
    "derniereActivite" TIMESTAMPTZ(6),
    "loginAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockUntil" TIMESTAMPTZ(6),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "volet" "Volet" NOT NULL DEFAULT 'FREELANCE',
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "tokenHash" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "deviceInfo" TEXT,
    "ipAddress" TEXT,
    "expiresAt" TIMESTAMPTZ(6) NOT NULL,
    "revoked" BOOLEAN NOT NULL DEFAULT false,
    "revokedAt" TIMESTAMPTZ(6),
    "revokedReason" TEXT,
    "lastUsedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "formations" (
    "titre" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "objectifs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "volet" "Volet" NOT NULL,
    "niveau" "FormationNiveau" NOT NULL DEFAULT 'DEBUTANT',
    "statut" "FormationStatus" NOT NULL DEFAULT 'BROUILLON',
    "dureeEstimee" INTEGER NOT NULL,
    "imageUrl" TEXT,
    "previewUrl" TEXT,
    "createurId" TEXT,
    "validateurId" TEXT,
    "dateValidation" TIMESTAMPTZ(6),
    "totalInscrits" INTEGER NOT NULL DEFAULT 0,
    "noteMoyenne" DOUBLE PRECISION,
    "nombreModules" INTEGER NOT NULL DEFAULT 0,
    "rectificationReason" "ValidationReason",
    "rectificationComment" TEXT,
    "archiveReason" "ValidationReason",
    "archiveComment" TEXT,
    "rejectionReason" "ValidationReason",
    "rejectionComment" TEXT,
    "publishedAt" TIMESTAMPTZ(6),
    "submittedAt" TIMESTAMPTZ(6),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),

    CONSTRAINT "formations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modules" (
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "ordre" INTEGER NOT NULL,
    "duree" INTEGER NOT NULL,
    "prerequisIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "estGratuit" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "image" TEXT,
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "formationId" UUID NOT NULL,

    CONSTRAINT "modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cours" (
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "ordre" INTEGER NOT NULL,
    "dureeMinutes" INTEGER NOT NULL,
    "typeCours" "TypeCours" NOT NULL DEFAULT 'THEORIQUE',
    "resume" VARCHAR(500),
    "estGratuit" BOOLEAN NOT NULL DEFAULT false,
    "estDebloque" BOOLEAN NOT NULL DEFAULT false,
    "vueCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "moduleId" UUID NOT NULL,

    CONSTRAINT "cours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supports" (
    "titre" TEXT NOT NULL,
    "type" "TypeSupport" NOT NULL,
    "urlFichier" TEXT NOT NULL,
    "tailleMo" DOUBLE PRECISION,
    "dureeSecondes" INTEGER,
    "ordre" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accessLevel" "AccessLevel" NOT NULL DEFAULT 'FREE',
    "description" TEXT,
    "isOfflineAllowed" BOOLEAN NOT NULL DEFAULT false,
    "isStreamable" BOOLEAN NOT NULL DEFAULT false,
    "mimeType" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "status" "SupportStatus" NOT NULL DEFAULT 'PUBLIE',
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "coursId" UUID NOT NULL,

    CONSTRAINT "supports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enrollments" (
    "enrolledAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(6),
    "status" "EnrollmentStatus" NOT NULL DEFAULT 'ACTIVE',
    "completedAt" TIMESTAMPTZ(6),
    "cancelledAt" TIMESTAMPTZ(6),
    "cancelledReason" TEXT,
    "amountPaid" DOUBLE PRECISION,
    "certificateIssued" BOOLEAN NOT NULL DEFAULT false,
    "certificateUrl" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "currency" TEXT DEFAULT 'Ar',
    "lastAccessedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paymentMethod" TEXT,
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "progressPercent" INTEGER NOT NULL DEFAULT 0,
    "suspendedAt" TIMESTAMPTZ(6),
    "suspendedReason" TEXT,
    "transactionId" TEXT,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "formationId" UUID NOT NULL,

    CONSTRAINT "enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "progressions" (
    "pourcentage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "niveau" "NiveauProgression" NOT NULL DEFAULT 'NON_DEMARRE',
    "validationMentor" BOOLEAN NOT NULL DEFAULT false,
    "dateDebut" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateFin" TIMESTAMPTZ(6),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "coursProgressions" JSONB NOT NULL DEFAULT '{}',
    "dateDerniereActivite" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateValidationMentor" TIMESTAMPTZ(6),
    "tempsTotalPasse" INTEGER NOT NULL DEFAULT 0,
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "formationId" UUID NOT NULL,
    "enrollmentId" UUID,

    CONSTRAINT "progressions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "type" "NotificationType" NOT NULL DEFAULT 'REMINDER',
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "action" TEXT,
    "metadata" JSONB,
    "status" "NotificationStatus" NOT NULL DEFAULT 'PENDING',
    "priority" "NotificationPriority" NOT NULL DEFAULT 'MEDIUM',
    "readAt" TIMESTAMP(3),
    "clickedAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "error" TEXT,
    "scheduledFor" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_pseudo_key" ON "users"("pseudo");

-- CreateIndex
CREATE UNIQUE INDEX "users_cin_key" ON "users"("cin");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_pseudo_idx" ON "users"("pseudo");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_tokenHash_key" ON "refresh_tokens"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_sessionId_key" ON "refresh_tokens"("sessionId");

-- CreateIndex
CREATE INDEX "refresh_tokens_userId_idx" ON "refresh_tokens"("userId");

-- CreateIndex
CREATE INDEX "refresh_tokens_tokenHash_idx" ON "refresh_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "refresh_tokens_expiresAt_idx" ON "refresh_tokens"("expiresAt");

-- CreateIndex
CREATE INDEX "refresh_tokens_sessionId_idx" ON "refresh_tokens"("sessionId");

-- CreateIndex
CREATE INDEX "modules_formationId_idx" ON "modules"("formationId");

-- CreateIndex
CREATE INDEX "cours_moduleId_idx" ON "cours"("moduleId");

-- CreateIndex
CREATE UNIQUE INDEX "supports_coursId_key" ON "supports"("coursId");

-- CreateIndex
CREATE INDEX "supports_coursId_idx" ON "supports"("coursId");

-- CreateIndex
CREATE INDEX "supports_status_idx" ON "supports"("status");

-- CreateIndex
CREATE INDEX "supports_type_idx" ON "supports"("type");

-- CreateIndex
CREATE INDEX "enrollments_userId_idx" ON "enrollments"("userId");

-- CreateIndex
CREATE INDEX "enrollments_formationId_idx" ON "enrollments"("formationId");

-- CreateIndex
CREATE INDEX "enrollments_status_idx" ON "enrollments"("status");

-- CreateIndex
CREATE INDEX "enrollments_paymentStatus_idx" ON "enrollments"("paymentStatus");

-- CreateIndex
CREATE UNIQUE INDEX "enrollments_userId_formationId_key" ON "enrollments"("userId", "formationId");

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
CREATE INDEX "notifications_scheduledFor_idx" ON "notifications"("scheduledFor");

-- CreateIndex
CREATE INDEX "notifications_userId_idx" ON "notifications"("userId");

-- CreateIndex
CREATE INDEX "notifications_userId_status_idx" ON "notifications"("userId", "status");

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

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
