-- CreateEnum
CREATE TYPE "ValidationReason" AS ENUM ('INCOMPLETE_CONTENT', 'MISSING_MODULES', 'TECHNICAL_ISSUE', 'PEDAGOGICAL_REVIEW', 'OTHER');

-- CreateEnum
CREATE TYPE "NotificationPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'SENT', 'DELIVERED', 'READ', 'CLICKED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('REMINDER', 'WARNING', 'CELEBRATION', 'EXPIRATION', 'PROMOTION', 'SYSTEM', 'MENTOR', 'COMMUNITY', 'CERTIFICATE', 'PAYMENT');

-- AlterTable
ALTER TABLE "formations" ADD COLUMN     "archiveComment" TEXT,
ADD COLUMN     "archiveReason" "ValidationReason",
ADD COLUMN     "nombreModules" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "publishedAt" TIMESTAMPTZ(6),
ADD COLUMN     "rectificationComment" TEXT,
ADD COLUMN     "rectificationReason" "ValidationReason",
ADD COLUMN     "rejectionComment" TEXT,
ADD COLUMN     "rejectionReason" "ValidationReason",
ADD COLUMN     "submittedAt" TIMESTAMPTZ(6);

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
CREATE INDEX "notifications_scheduledFor_idx" ON "notifications"("scheduledFor");

-- CreateIndex
CREATE INDEX "notifications_userId_idx" ON "notifications"("userId");

-- CreateIndex
CREATE INDEX "notifications_userId_status_idx" ON "notifications"("userId", "status");

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
