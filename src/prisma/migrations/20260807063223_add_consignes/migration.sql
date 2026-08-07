-- CreateEnum
CREATE TYPE "ConsigneType" AS ENUM ('CONSIGNE', 'SESSION', 'RDV');

-- CreateTable
CREATE TABLE "consignes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "date" TIMESTAMPTZ(6) NOT NULL,
    "type" "ConsigneType" NOT NULL DEFAULT 'CONSIGNE',
    "mentorId" UUID NOT NULL,
    "apprenantId" UUID,
    "formationId" UUID,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "consignes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "consignes_mentorId_idx" ON "consignes"("mentorId");

-- CreateIndex
CREATE INDEX "consignes_apprenantId_idx" ON "consignes"("apprenantId");

-- CreateIndex
CREATE INDEX "consignes_formationId_idx" ON "consignes"("formationId");

-- CreateIndex
CREATE INDEX "consignes_date_idx" ON "consignes"("date");

-- AddForeignKey
ALTER TABLE "consignes" ADD CONSTRAINT "consignes_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consignes" ADD CONSTRAINT "consignes_apprenantId_fkey" FOREIGN KEY ("apprenantId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consignes" ADD CONSTRAINT "consignes_formationId_fkey" FOREIGN KEY ("formationId") REFERENCES "formations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
