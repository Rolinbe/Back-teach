/*
  Warnings:

  - You are about to drop the column `statut` on the `supports` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "supports_statut_idx";

-- AlterTable
ALTER TABLE "supports" DROP COLUMN "statut",
ADD COLUMN     "status" "SupportStatus" NOT NULL DEFAULT 'PUBLIE';

-- CreateIndex
CREATE INDEX "supports_status_idx" ON "supports"("status");
