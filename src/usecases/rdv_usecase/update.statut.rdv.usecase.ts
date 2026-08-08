// src/usecases/rdv_usecase/update.statut.rdv.usecase.ts

import type { RdvGateway } from "../../domain/gateways/rdv.gateway.js";

export class UpdateRdvStatutUseCase {
  private constructor(private readonly rdvGateway: RdvGateway) {}

  public static create(rdvGateway: RdvGateway): UpdateRdvStatutUseCase {
    return new UpdateRdvStatutUseCase(rdvGateway);
  }

  public async execute(id: string, statut: string, actorId: string) {
    if (!id) {
      throw new Error("L'identifiant du rendez-vous est requis");
    }
    const updated = await this.rdvGateway.updateStatut(id, statut, actorId);
    if (!updated) {
      throw new Error("Rendez-vous non trouvé");
    }
    return updated.toPublic();
  }
}
