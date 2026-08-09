// src/usecases/disponibilite_usecase/list.disponibilite.usecase.ts

import type { DisponibiliteGateway } from "../../domain/gateways/disponibilite.gateway.js";

export class ListDisponibiliteUseCase {
  private constructor(private readonly disponibiliteGateway: DisponibiliteGateway) {}

  public static create(disponibiliteGateway: DisponibiliteGateway): ListDisponibiliteUseCase {
    return new ListDisponibiliteUseCase(disponibiliteGateway);
  }

  public async execute(userId: string, mentorId?: string) {
    const cible = mentorId || userId;
    return this.disponibiliteGateway.listByMentor(cible);
  }
}
