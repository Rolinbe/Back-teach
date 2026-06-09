// src/domain/dtos/enrollment.dtos.ts

import { EnrollmentStatus, PaymentStatus } from "../../shared/constant.js";

export interface CreateEnrollmentInputDTO {
  formationId: string;
  userId: string;
  amount?: number;
  paymentMethod?: string;
  expiresInDays?: number;
}

export interface CreateEnrollmentOutputDTO {
  id: string;
  userId: string;
  formationId: string;
  formationTitre: string;
  enrolledAt: Date;
  expiresAt: Date | null;
  status: EnrollmentStatus;
  paymentStatus: PaymentStatus;
  amountPaid: number | null;
  progressPercent: number;
  canAccess: boolean;
}

export interface ConfirmPaymentInputDTO {
  enrollmentId: string;
  adminId: string;
  transactionId?: string;
  commentaire?: string;
}

export interface ConfirmPaymentOutputDTO {
  id: string;
  status: EnrollmentStatus;
  paymentStatus: PaymentStatus;
  amountPaid: number | null;
  confirmedAt: Date;
  message: string;
}

export interface UpdateEnrollmentPaymentDTO {
  enrollmentId: string;
  paymentStatus: PaymentStatus;
  transactionId?: string;
  amount?: number;
  commentaire?: string;
}

export interface EnrollmentPaymentInfoDTO {
  id: string;
  userId: string;
  formationId: string;
  formationTitre: string;
  amountPaid: number | null;
  paymentStatus: PaymentStatus;
  paymentMethod: string | null;
  transactionId: string | null;
  enrolledAt: Date;
  isPaid: boolean;
  isAwaitingPayment: boolean;
  daysSinceEnrollment: number;
}

export interface EnrollmentListFilters {
  status?: EnrollmentStatus;
  paymentStatus?: PaymentStatus;
  formationId?: string;
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}