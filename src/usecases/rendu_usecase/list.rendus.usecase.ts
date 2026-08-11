// src/usecases/rendu_usecase/list.rendus.usecase.ts

import type { RenduGateway, RenduDTO } from "../../domain/gateways/rendu.gateway.js";

const MENTOR_ROLES = ["MENTOR", "FORMATEUR", "ADMIN", "PEDAGOGIQUE"];

export class ListRendusUseCase {
  private constructor(private readonly renduGateway: RenduGateway) {}

  public static create(renduGateway: RenduGateway): ListRendusUseCase {
    return new ListRendusUseCase(renduGateway);
  }

  public async execute(userId: string, role: string): Promise<RenduDTO[]> {
    if (MENTOR_ROLES.includes(role)) {
      return this.renduGateway.listForMentor(userId);
    }
    return this.renduGateway.listForApprenant(userId);
  }
}
