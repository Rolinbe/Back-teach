// src/usecases/enrollment_usecase/count.formation.enrollments.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";

export interface FormationEnrollmentStatsDTO {
  formationId: string;
  totalEnrollments: number;
  activeEnrollments: number;
  completedEnrollments: number;
  pendingPayments: number;
  totalRevenue: number;
}

export class CountFormationEnrollmentsUseCase {
  private constructor(private readonly enrollmentGateway: EnrollmentGateway) {}

  public static create(enrollmentGateway: EnrollmentGateway): CountFormationEnrollmentsUseCase {
    return new CountFormationEnrollmentsUseCase(enrollmentGateway);
  }

  public async execute(formationId: string): Promise<FormationEnrollmentStatsDTO> {
    if (!formationId) {
      throw new Error("L'ID de la formation est requis");
    }

    // Récupérer toutes les inscriptions de la formation
    const result = await this.enrollmentGateway.findByFormation(formationId, 1, 1000);

    const enrollments = result.enrollments;

    const activeEnrollments = enrollments.filter(e => e.status === "ACTIVE").length;
    const completedEnrollments = enrollments.filter(e => e.status === "COMPLETED").length;
    const pendingPayments = enrollments.filter(e => e.paymentStatus === "PENDING").length;
    const totalRevenue = enrollments
      .filter(e => e.paymentStatus === "PAID")
      .reduce((sum, e) => sum + (e.amountPaid || 0), 0);

    return {
      formationId,
      totalEnrollments: result.total,
      activeEnrollments,
      completedEnrollments,
      pendingPayments,
      totalRevenue,
    };
  }
}