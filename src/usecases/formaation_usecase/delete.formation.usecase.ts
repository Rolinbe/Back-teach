import type { FormationGateway } from "../../domain/gateways/formation_gateway.js";

export class DeleteFormationUseCase {

  private constructor(
    private readonly formationGateway: FormationGateway
  ) {}

  public static create(formationGateway: FormationGateway) {
    return new DeleteFormationUseCase(formationGateway);
  }

  public async execute(id: string): Promise<void> {

    const formation = await this.formationGateway.findById(id);

    if (!formation) {
      throw new Error("Formation introuvable");
    }

    // règle métier (optionnel mais pro)
    if (formation.estPubliee()) {
      throw new Error("Impossible de supprimer une formation publiée");
    }

    await this.formationGateway.delete(id);
  }
}