-- DropForeignKey
ALTER TABLE "rendus" DROP CONSTRAINT "rendus_apprenantId_fkey";

-- DropForeignKey
ALTER TABLE "rendus" DROP CONSTRAINT "rendus_consigneId_fkey";

-- DropForeignKey
ALTER TABLE "rendus" DROP CONSTRAINT "rendus_formationId_fkey";

-- DropForeignKey
ALTER TABLE "rendus" DROP CONSTRAINT "rendus_mentorId_fkey";

-- AlterTable
ALTER TABLE "consignes" ADD COLUMN     "descriptionMg" TEXT,
ADD COLUMN     "titreMg" TEXT;

-- AlterTable
ALTER TABLE "cours" ADD COLUMN     "descriptionMg" TEXT,
ADD COLUMN     "resumeMg" VARCHAR(500),
ADD COLUMN     "titreMg" TEXT;

-- AlterTable
ALTER TABLE "formations" ADD COLUMN     "descriptionMg" TEXT,
ADD COLUMN     "titreMg" TEXT;

-- AlterTable
ALTER TABLE "modules" ADD COLUMN     "descriptionMg" TEXT,
ADD COLUMN     "titreMg" TEXT;

-- AlterTable
ALTER TABLE "quiz_questions" ADD COLUMN     "questionMg" TEXT;

-- AlterTable
ALTER TABLE "quizs" ADD COLUMN     "titreMg" TEXT,
ALTER COLUMN "seuilReussite" SET DEFAULT 70;

-- AlterTable
ALTER TABLE "rendus" ALTER COLUMN "statut" SET NOT NULL,
ALTER COLUMN "dateSoumission" SET NOT NULL,
ALTER COLUMN "createdAt" SET NOT NULL,
ALTER COLUMN "updatedAt" SET NOT NULL;

-- AlterTable
ALTER TABLE "supports" ADD COLUMN     "descriptionMg" TEXT,
ADD COLUMN     "titreMg" TEXT;

-- CreateIndex
CREATE INDEX "rendus_consigneId_idx" ON "rendus"("consigneId");

-- RenameForeignKey
ALTER TABLE "users" RENAME CONSTRAINT "users_mentorid_fkey" TO "users_mentorId_fkey";

-- AddForeignKey
ALTER TABLE "rendus" ADD CONSTRAINT "rendus_apprenantId_fkey" FOREIGN KEY ("apprenantId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rendus" ADD CONSTRAINT "rendus_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rendus" ADD CONSTRAINT "rendus_consigneId_fkey" FOREIGN KEY ("consigneId") REFERENCES "consignes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rendus" ADD CONSTRAINT "rendus_formationId_fkey" FOREIGN KEY ("formationId") REFERENCES "formations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "rendus_apprenant_idx" RENAME TO "rendus_apprenantId_idx";

-- RenameIndex
ALTER INDEX "rendus_mentor_idx" RENAME TO "rendus_mentorId_idx";
