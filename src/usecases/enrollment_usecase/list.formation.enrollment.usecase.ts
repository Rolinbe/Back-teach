// src/usecases/enrollment_usecase/list.formation.enrollments.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { EnrollmentData } from "../../domain/gateways/enrollement.gateway.js";

export interface FormationEnrollmentsResult {
  enrollments: (EnrollmentData & { userName?: string; userEmail?: string })[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class ListFormationEnrollmentsUseCase {
  private constructor(
    private readonly enrollmentGateway: EnrollmentGateway,
    private readonly userGateway: any // À typer correctement
  ) {}

  public static create(
    enrollmentGateway: EnrollmentGateway,
    userGateway: any
  ): ListFormationEnrollmentsUseCase {
    return new ListFormationEnrollmentsUseCase(enrollmentGateway, userGateway);
  }

  public async execute(
    formationId: string,
    adminId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<FormationEnrollmentsResult> {
    // Vérifier que l'admin a les droits (à implémenter)
    // ...

    if (!formationId) {
      throw new Error("L'ID de la formation est requis");
    }

    const result = await this.enrollmentGateway.findByFormation(formationId, page, limit);

    // Enrichir avec les informations utilisateur
    const enrollmentsWithUser = await Promise.all(
      result.enrollments.map(async (enrollment) => {
        try {
          const user = await this.userGateway.findById(enrollment.userId);
          return {
            ...enrollment,
            userName: user ? `${user.prenom} ${user.nom}` : "Inconnu",
            userEmail: user?.email || "Inconnu",
          };
        } catch {
          return {
            ...enrollment,
            userName: "Inconnu",
            userEmail: "Inconnu",
          };
        }
      })
    );

    return {
      enrollments: enrollmentsWithUser,
      total: result.total,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    };
  }
}