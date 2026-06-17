// src/usecases/enrollment_usecase/list.paiement.pending.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { EnrollmentPaymentInfoDTO } from "../../domain/dtos/enrollement.dtos.js";
import { PAYMENTSTATUS, PaymentStatus } from "../../shared/constant.js";

export interface PendingPaymentsResult {
  payments: EnrollmentPaymentInfoDTO[];
  total: number;
  totalAmount: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class ListPendingPaymentsUseCase {
  private constructor(private readonly enrollmentGateway: EnrollmentGateway) {}

  public static create(enrollmentGateway: EnrollmentGateway): ListPendingPaymentsUseCase {
    return new ListPendingPaymentsUseCase(enrollmentGateway);
  }

  public async execute(
    adminId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<PendingPaymentsResult> {
    // Vérifier que l'admin existe (à implémenter)
    // ...

    const result = await this.enrollmentGateway.findByPaymentStatus(
      PAYMENTSTATUS.PENDING,
      page,
      limit
    );

    // ✅ CORRECTION : Typer correctement paymentStatus
    const payments: EnrollmentPaymentInfoDTO[] = result.enrollments.map((enrollment) => ({
      id: enrollment.id,
      userId: enrollment.userId,
      formationId: enrollment.formationId,
      formationTitre: enrollment.formation?.titre || "Formation",
      amountPaid: enrollment.amountPaid,
      paymentStatus: enrollment.paymentStatus as PaymentStatus, // ✅ Cast explicite
      paymentMethod: enrollment.paymentMethod,
      transactionId: enrollment.transactionId,
      enrolledAt: enrollment.enrolledAt,
      isPaid: false,
      isAwaitingPayment: true,
      daysSinceEnrollment: Math.floor(
        (Date.now() - new Date(enrollment.enrolledAt).getTime()) / (1000 * 60 * 60 * 24)
      ),
    }));

    const totalAmount = payments.reduce((sum, p) => sum + (p.amountPaid || 0), 0);

    return {
      payments,
      total: result.total,
      totalAmount,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };
  }
}