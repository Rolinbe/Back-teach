// src/usecases/coach_usecase/validate.progression.usecase.ts

import type { CoachGateway } from "../../domain/gateways/coach.gateway.js";
import type { ProgressionGateway } from "../../domain/gateways/progression.gateway.js";

export interface ValidateProgressionParams {
  valide: boolean;
  niveau?: string;
}

export class ValidateProgressionUseCase {
  private constructor(
    private readonly coachGateway: CoachGateway,
    private readonly progressionGateway?: ProgressionGateway
  ) {}

  public static create(
    coachGateway: CoachGateway,
    progressionGateway?: ProgressionGateway
  ): ValidateProgressionUseCase {
    return new ValidateProgressionUseCase(coachGateway, progressionGateway);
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

    // Lot A : après validation mentor, recalculer les états modules de la formation
    // → le module en attente de validation passe TERMINE et débloque le suivant.
    let modules: Array<{ moduleId: string; titre: string; etat: string; quizReussi: boolean }> = [];
    if (this.progressionGateway) {
      try {
        const etats = await this.progressionGateway.recalculerProgressionEtats(
          progression.userId,
          progression.formationId
        );
        modules = etats.modules.map((m) => ({
          moduleId: m.moduleId,
          titre: m.titre,
          etat: m.etat,
          quizReussi: m.quizReussi,
        }));
      } catch (error: any) {
        console.error(
          "❌ [ValidateProgressionUseCase] Échec recalcul progression:",
          error?.message
        );
      }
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
      modules,
    };
  }
}
