// src/usecases/consigne_usecase/list.consigne.usecase.ts

import type { ConsigneGateway } from "../../domain/gateways/consigne.gateway.js";

export class ListConsigneUseCase {
  private constructor(private readonly consigneGateway: ConsigneGateway) {}

  public static create(consigneGateway: ConsigneGateway): ListConsigneUseCase {
    return new ListConsigneUseCase(consigneGateway);
  }

  public async execute(userId: string, role: string) {
    const consignes = await this.consigneGateway.findForUser(userId, role);
    return consignes.map((c) => c.toPublic());
  }
}
