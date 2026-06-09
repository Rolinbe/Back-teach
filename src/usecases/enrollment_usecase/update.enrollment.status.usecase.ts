// src/usecases/enrollment_usecase/update.enrollment.status.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { EnrollmentData } from "../../domain/gateways/enrollement.gateway.js";
import { EnrollmentStatus } from "../../shared/constant.js";

export interface UpdateEnrollmentStatusInputDTO {
  enrollmentId: string;
  status: EnrollmentStatus;
  reason?: string;
  adminId: string;
}

export class UpdateEnrollmentStatusUseCase {
  private constructor(private readonly enrollmentGateway: EnrollmentGateway) {}

  public static create(enrollmentGateway: EnrollmentGateway): UpdateEnrollmentStatusUseCase {
    return new UpdateEnrollmentStatusUseCase(enrollmentGateway);
  }

  public async execute(dto: UpdateEnrollmentStatusInputDTO): Promise<EnrollmentData> {
    // Vérifier que l'admin a les droits (à implémenter)
    // ...

    // Vérifier que l'inscription existe
    const enrollment = await this.enrollmentGateway.findById(dto.enrollmentId);
    if (!enrollment) {
      throw new Error("Inscription non trouvée");
    }

    // Vérifier la transition de statut
    const validTransitions: Record<string, string[]> = {
      ACTIVE: ["COMPLETED", "CANCELLED", "SUSPENDED"],
      COMPLETED: [],
      CANCELLED: [],
      SUSPENDED: ["ACTIVE", "CANCELLED"],
      EXPIRED: [],
    };

    const allowedTransitions = validTransitions[enrollment.status] || [];
    if (!allowedTransitions.includes(dto.status)) {
      throw new Error(
        `Transition non autorisée : ${enrollment.status} → ${dto.status}. ` +
        `Transitions autorisées : ${allowedTransitions.join(", ")}`
      );
    }

    // Mettre à jour le statut
    const updatedEnrollment = await this.enrollmentGateway.updateStatus(
      dto.enrollmentId,
      dto.status,
      dto.reason
    );

    return updatedEnrollment;
  }
}