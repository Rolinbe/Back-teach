// src/usecases/disponibilite_usecase/delete.disponibilite.usecase.ts

import type { DisponibiliteGateway } from "../../domain/gateways/disponibilite.gateway.js";

export class DeleteDisponibiliteUseCase {
  private constructor(private readonly disponibiliteGateway: DisponibiliteGateway) {}

  public static create(disponibiliteGateway: DisponibiliteGateway): DeleteDisponibiliteUseCase {
    return new DeleteDisponibiliteUseCase(disponibiliteGateway);
  }

  public async execute(actorId: string, disponibiliteId: string) {
    return this.disponibiliteGateway.delete(disponibiliteId, actorId);
  }
}
