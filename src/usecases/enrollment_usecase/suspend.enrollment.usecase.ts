// src/usecases/enrollment_usecase/suspend.enrollment.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { EnrollmentData } from "../../domain/gateways/enrollement.gateway.js";

export interface SuspendEnrollmentInputDTO {
  enrollmentId: string;
  adminId: string;
  reason: string;
}

export class SuspendEnrollmentUseCase {
  private constructor(private readonly enrollmentGateway: EnrollmentGateway) {}

  public static create(enrollmentGateway: EnrollmentGateway): SuspendEnrollmentUseCase {
    return new SuspendEnrollmentUseCase(enrollmentGateway);
  }

  public async execute(dto: SuspendEnrollmentInputDTO): Promise<EnrollmentData> {
    // Vérifier que l'admin a les droits
    // ...

    // Vérifier que l'inscription existe
    const enrollment = await this.enrollmentGateway.findById(dto.enrollmentId);
    if (!enrollment) {
      throw new Error("Inscription non trouvée");
    }

    if (enrollment.status !== "ACTIVE") {
      throw new Error(`Seule une inscription active peut être suspendue. Statut actuel : ${enrollment.status}`);
    }

    if (!dto.reason || dto.reason.trim().length < 5) {
      throw new Error("La raison de la suspension doit contenir au moins 5 caractères");
    }

    return this.enrollmentGateway.updateStatus(dto.enrollmentId, "SUSPENDED", dto.reason);
  }
}