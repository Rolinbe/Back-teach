// src/domain/gateways/enrollment.gateway.ts

import { Enrollment } from "../entities/Enrollement";
import type { EnrollmentStatus } from "../../shared/constant";

export interface EnrollmentData {
  id: string;
  userId: string;
  formationId: string;
  enrolledAt: Date;
  expiresAt: Date | null;
  status: EnrollmentStatus;
  completedAt: Date | null;
  cancelledAt: Date | null;
  cancelledReason: string | null;
}

export interface EnrollmentWithProgress extends EnrollmentData {
  progression?: {
    id: string;
    pourcentage: number;
    niveau: string;
    dateDebut: Date;
    dateFin: Date | null;
  } | null;
}

export interface EnrollmentGateway {
  create(data: Omit<EnrollmentData, 'id' | 'enrolledAt'>): Promise<EnrollmentData>;
  findByUserAndFormation(userId: string, formationId: string): Promise<EnrollmentData | null>;
  findByUser(userId: string, page?: number, limit?: number): Promise<{ enrollments: EnrollmentWithProgress[], total: number }>;
  findByFormation(formationId: string, page?: number, limit?: number): Promise<{ enrollments: EnrollmentData[], total: number }>;
  updateStatus(enrollmentId: string, status: EnrollmentStatus, reason?: string): Promise<EnrollmentData>;
  cancel(userId: string, formationId: string, reason?: string): Promise<void>;
  isEnrolled(userId: string, formationId: string): Promise<boolean>;
  countEnrolledByFormation(formationId: string): Promise<number>;
}