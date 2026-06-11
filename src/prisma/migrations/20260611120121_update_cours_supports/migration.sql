-- DropIndex
DROP INDEX "supports_coursId_key";

-- CreateIndex
CREATE INDEX "cours_ordre_idx" ON "cours"("ordre");

-- CreateIndex
CREATE INDEX "supports_accessLevel_idx" ON "supports"("accessLevel");
