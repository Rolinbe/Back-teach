/*
  Warnings:

  - You are about to drop the column `modules` on the `progressions` table. All the data in the column will be lost.
  - You are about to drop the column `moduleId` on the `supports` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId,formationId]` on the table `progressions` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[coursId]` on the table `supports` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `coursProgressions` to the `progressions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `coursId` to the `supports` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "TypeCours" AS ENUM ('THEORIQUE', 'PRATIQUE', 'QUIZ', 'PROJET');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "TypeSupport" ADD VALUE 'PPT';
ALTER TYPE "TypeSupport" ADD VALUE 'PPTX';

-- DropForeignKey
ALTER TABLE "supports" DROP CONSTRAINT "supports_moduleId_fkey";

-- DropIndex
DROP INDEX "supports_moduleId_idx";

-- AlterTable
ALTER TABLE "progressions" DROP COLUMN "modules",
ADD COLUMN     "coursProgressions" JSONB NOT NULL;

-- AlterTable
ALTER TABLE "supports" DROP COLUMN "moduleId",
ADD COLUMN     "coursId" TEXT NOT NULL,
ALTER COLUMN "ordre" SET DEFAULT 1;

-- DropEnum
DROP TYPE "EnrollmentStatus";

-- CreateTable
CREATE TABLE "cours" (
    "id" TEXT NOT NULL,
    "moduleId" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "ordre" INTEGER NOT NULL,
    "dureeMinutes" INTEGER NOT NULL,
    "typeCours" "TypeCours" NOT NULL DEFAULT 'THEORIQUE',
    "resume" VARCHAR(500),
    "estGratuit" BOOLEAN NOT NULL DEFAULT false,
    "estDebloque" BOOLEAN NOT NULL DEFAULT false,
    "vueCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cours_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cours_moduleId_idx" ON "cours"("moduleId");

-- CreateIndex
CREATE UNIQUE INDEX "progressions_userId_formationId_key" ON "progressions"("userId", "formationId");

-- CreateIndex
CREATE UNIQUE INDEX "supports_coursId_key" ON "supports"("coursId");

-- CreateIndex
CREATE INDEX "supports_coursId_idx" ON "supports"("coursId");

-- AddForeignKey
ALTER TABLE "cours" ADD CONSTRAINT "cours_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "modules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supports" ADD CONSTRAINT "supports_coursId_fkey" FOREIGN KEY ("coursId") REFERENCES "cours"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progressions" ADD CONSTRAINT "progressions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
