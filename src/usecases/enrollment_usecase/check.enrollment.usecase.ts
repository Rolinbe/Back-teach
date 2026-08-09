// src/usecases/enrollment_usecase/check.enrollment.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";

export interface CheckEnrollmentOutputDTO {
  isEnrolled: boolean;
  enrollmentId?: string;
  status?: string;
  paymentStatus?: string;
  amountPaid?: number | null;
  canAccess?: boolean;
}

export class CheckEnrollmentUseCase {
  private constructor(private readonly enrollmentGateway: EnrollmentGateway) {}

  public static create(enrollmentGateway: EnrollmentGateway): CheckEnrollmentUseCase {
    return new CheckEnrollmentUseCase(enrollmentGateway);
  }

  public async execute(userId: string, formationId: string): Promise<CheckEnrollmentOutputDTO> {
    if (!userId || !formationId) {
      return { isEnrolled: false };
    }

    const enrollment = await this.enrollmentGateway.findByUserAndFormation(userId, formationId);

    if (!enrollment) {
      return { isEnrolled: false };
    }

    return {
      isEnrolled: true,
      enrollmentId: enrollment.id,
      status: enrollment.status,
      paymentStatus: enrollment.paymentStatus,
      amountPaid: enrollment.amountPaid,
      canAccess: enrollment.paymentStatus === "PAID" && enrollment.status === "ACTIVE",
    };
  }
}