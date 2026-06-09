// src/usecases/enrollment_usecase/reactivate.enrollment.usecase.ts

import { EnrollmentData, EnrollmentGateway } from "../../domain/gateways/enrollement.gateway";

export interface ReactivateEnrollmentInputDTO {
  enrollmentId: string;
  adminId: string;
}

export class ReactivateEnrollmentUseCase {
  private constructor(private readonly enrollmentGateway: EnrollmentGateway) {}

  public static create(enrollmentGateway: EnrollmentGateway): ReactivateEnrollmentUseCase {
    return new ReactivateEnrollmentUseCase(enrollmentGateway);
  }

  public async execute(dto: ReactivateEnrollmentInputDTO): Promise<EnrollmentData> {
    // Vérifier que l'admin a les droits
    // ...

    const enrollment = await this.enrollmentGateway.findById(dto.enrollmentId);
    if (!enrollment) {
      throw new Error("Inscription non trouvée");
    }

    if (enrollment.status !== "SUSPENDED") {
      throw new Error(`Seule une inscription suspendue peut être réactivée. Statut actuel : ${enrollment.status}`);
    }

    return this.enrollmentGateway.updateStatus(dto.enrollmentId, "ACTIVE");
  }
}