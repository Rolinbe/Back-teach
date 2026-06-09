// src/domain/gateways/enrollement.gateway.ts

import { Enrollment } from "../entities/Enrollement";

export interface EnrollmentData {
  id: string;
  userId: string;
  formationId: string;
  enrolledAt: Date;
  expiresAt: Date | null;
  lastAccessedAt: Date;
  completedAt: Date | null;
  status: string;
  suspendedAt: Date | null;
  suspendedReason: string | null;
  cancelledAt: Date | null;
  cancelledReason: string | null;
  progressPercent: number;
  certificateIssued: boolean;
  certificateUrl: string | null;
  paymentStatus: string;
  paymentMethod: string | null;
  amountPaid: number | null;
  currency: string | null;
  transactionId: string | null;
  createdAt: Date;
  updatedAt: Date;
  // Relations optionnelles
  formation?: {
    id: string;
    titre: string;
  };
}

export interface EnrollmentWithProgress extends EnrollmentData {
  progression?: {
    id: string;
    pourcentage: number;
    niveau: string;
  } | null;
}

export interface EnrollmentGateway {
  // Méthodes CRUD de base
  create(enrollment: Enrollment): Promise<Enrollment>;
  findById(id: string): Promise<EnrollmentData | null>;  // ✅ AJOUTER
  update(enrollment: Enrollment): Promise<Enrollment>;   // ✅ AJOUTER
  
  // Méthodes de recherche
  findByUserAndFormation(userId: string, formationId: string): Promise<EnrollmentData | null>;
  findByUser(userId: string, page?: number, limit?: number): Promise<{ enrollments: EnrollmentWithProgress[]; total: number }>;
  findByFormation(formationId: string, page?: number, limit?: number): Promise<{ enrollments: EnrollmentData[]; total: number }>;
  findByPaymentStatus(paymentStatus: string, page?: number, limit?: number): Promise<{ enrollments: EnrollmentData[]; total: number }>; // ✅ AJOUTER
  
  // Méthodes de mise à jour
  updateStatus(enrollmentId: string, status: string, reason?: string): Promise<EnrollmentData>;
  cancel(userId: string, formationId: string, reason?: string): Promise<void>;
  
  // Méthodes de vérification
  isEnrolled(userId: string, formationId: string): Promise<boolean>;
  countEnrolledByFormation(formationId: string): Promise<number>;
  // src/domain/gateways/enrollement.gateway.ts (ajouts)


  // ... méthodes existantes
  
 
}
