// src/usecases/coach_usecase/validate.progression.usecase.ts

import type { CoachGateway } from "../../domain/gateways/coach.gateway.js";

export interface ValidateProgressionParams {
  valide: boolean;
  niveau?: string;
}

export class ValidateProgressionUseCase {
  private constructor(private readonly coachGateway: CoachGateway) {}

  public static create(coachGateway: CoachGateway): ValidateProgressionUseCase {
    return new ValidateProgressionUseCase(coachGateway);
  }

  public async execute(coachId: string, progressionId: string, params: ValidateProgressionParams) {
    const progression = await this.coachGateway.validateProgression(
      coachId,
      progressionId,
      params.valide,
      params.niveau
    );

    if (!progression) {
      throw new Error("Progression introuvable ou non liée à ce mentor");
    }

    return {
      formationId: progression.formationId,
      formationTitre: progression.formationTitre,
      pourcentage: progression.pourcentage,
      niveau: progression.niveau,
      validationMentor: progression.validationMentor,
      dateDerniereActivite: progression.dateDerniereActivite
        ? progression.dateDerniereActivite.toISOString()
        : null,
      tempsTotalPasse: progression.tempsTotalPasse,
    };
  }
}
