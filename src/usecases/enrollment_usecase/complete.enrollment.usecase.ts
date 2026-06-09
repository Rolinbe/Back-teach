// src/usecases/enrollment_usecase/complete.enrollment.usecase.ts

import { EnrollmentData, EnrollmentGateway } from "../../domain/gateways/enrollement.gateway";

export interface CompleteEnrollmentInputDTO {
  enrollmentId: string;
  userId: string;
}

export class CompleteEnrollmentUseCase {
  private constructor(private readonly enrollmentGateway: EnrollmentGateway) {}

  public static create(enrollmentGateway: EnrollmentGateway): CompleteEnrollmentUseCase {
    return new CompleteEnrollmentUseCase(enrollmentGateway);
  }

  public async execute(dto: CompleteEnrollmentInputDTO): Promise<EnrollmentData> {
    const enrollment = await this.enrollmentGateway.findById(dto.enrollmentId);
    if (!enrollment) {
      throw new Error("Inscription non trouvée");
    }

    // Vérifier que l'utilisateur est le propriétaire
    if (enrollment.userId !== dto.userId) {
      throw new Error("Vous n'êtes pas autorisé à modifier cette inscription");
    }

    if (enrollment.status !== "ACTIVE") {
      throw new Error(`Seule une inscription active peut être terminée. Statut actuel : ${enrollment.status}`);
    }

    if (enrollment.progressPercent < 100) {
      throw new Error(`La formation n'est pas complétée à 100%. Progression actuelle : ${enrollment.progressPercent}%`);
    }

    return this.enrollmentGateway.updateStatus(dto.enrollmentId, "COMPLETED");
  }
}