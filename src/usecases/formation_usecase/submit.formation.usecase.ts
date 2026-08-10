// src/usecases/formation_usecase/submit.formation.usecase.ts

import type { FormationGateway } from "../../domain/gateways/formation.gateway.js";
import type { Formation } from "../../domain/entities/Formation.js";

export class SubmitFormationUseCase {
  private constructor(
    private readonly formationGateway: FormationGateway
  ) {}

  public static create(formationGateway: FormationGateway) {
    return new SubmitFormationUseCase(formationGateway);
  }

  public async execute(formationId: string): Promise<Formation> {
    const formation = await this.formationGateway.findById(formationId);
    if (!formation) {
      throw new Error("Formation introuvable");
    }

    const soumise = formation.soumettre();
    return this.formationGateway.update(soumise);
  }
}
