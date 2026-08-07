// src/usecases/cours_usecase/mark.cours.vu.usecase.ts

import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";

export class MarkCoursVuUseCase {
  private constructor(private readonly coursGateway: CoursGateway) {}

  public static create(coursGateway: CoursGateway): MarkCoursVuUseCase {
    return new MarkCoursVuUseCase(coursGateway);
  }

  public async execute(coursId: string, userId: string) {
    if (!coursId) {
      throw new Error("L'ID du cours est requis");
    }
    if (!userId) {
      throw new Error("Authentification requise");
    }

    const result = await this.coursGateway.marquerCoursLu(coursId, userId);

    return {
      coursId,
      lu: result.lu,
      pourcentage: result.pourcentage,
    };
  }
}
