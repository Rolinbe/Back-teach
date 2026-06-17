// src/usecases/enrollment_usecase/list.user.enrollment.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { CreateEnrollmentOutputDTO } from "../../domain/dtos/enrollement.dtos.js";
import { EnrollmentStatus, PaymentStatus } from "../../shared/constant.js";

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

    // ✅ CORRECTION : Typer correctement status et paymentStatus
    const enrollments: CreateEnrollmentOutputDTO[] = result.enrollments.map((enrollment) => ({
      id: enrollment.id,
      userId: enrollment.userId,
      formationId: enrollment.formationId,
      formationTitre: (enrollment as any).formation?.titre || "Formation",
      enrolledAt: enrollment.enrolledAt,
      expiresAt: enrollment.expiresAt,
      status: enrollment.status as EnrollmentStatus, // ✅ Cast explicite
      paymentStatus: enrollment.paymentStatus as PaymentStatus, // ✅ Cast explicite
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