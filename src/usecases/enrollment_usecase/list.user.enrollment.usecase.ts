// src/usecases/enrollment_usecase/list.user.enrollments.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { CreateEnrollmentOutputDTO } from "../../domain/dtos/enrollement.dtos.js";

export class ListUserEnrollmentsUseCase {
  private constructor(private readonly enrollmentGateway: EnrollmentGateway) {}

  public static create(enrollmentGateway: EnrollmentGateway): ListUserEnrollmentsUseCase {
    return new ListUserEnrollmentsUseCase(enrollmentGateway);
  }

  public async execute(
    userId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    enrollments: CreateEnrollmentOutputDTO[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const result = await this.enrollmentGateway.findByUser(userId, page, limit);

    const enrollments = result.enrollments.map((enrollment) => ({
      id: enrollment.id,
      userId: enrollment.userId,
      formationId: enrollment.formationId,
      formationTitre: (enrollment as any).formation?.titre || "Formation",
      enrolledAt: enrollment.enrolledAt,
      expiresAt: enrollment.expiresAt,
      status: enrollment.status,
      paymentStatus: enrollment.paymentStatus,
      amountPaid: enrollment.amountPaid,
      progressPercent: enrollment.progressPercent,
      canAccess: enrollment.paymentStatus === "PAID" && enrollment.status === "ACTIVE",
    }));

    return {
      enrollments,
      total: result.total,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };
  }
}