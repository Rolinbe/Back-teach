import type { FormationGateway } from "../../domain/gateways/formation_gateway.js";
import type { Formation } from "../../domain/entities/Formation.js";

export class GetDetailFormationUseCase {

  private constructor(
    private readonly formationGateway: FormationGateway
  ) {}

  public static create(formationGateway: FormationGateway) {
    return new GetDetailFormationUseCase(formationGateway);
  }

  public async execute(id: string): Promise<Formation> {

    const formation = await this.formationGateway.findById(id);

    if (!formation) {
      throw new Error("Formation introuvable");
    }

    return formation;
  }
}