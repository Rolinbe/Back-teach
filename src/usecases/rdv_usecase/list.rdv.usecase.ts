// src/usecases/rdv_usecase/list.rdv.usecase.ts

import type { RdvGateway } from "../../domain/gateways/rdv.gateway.js";

export class ListRdvUseCase {
  private constructor(private readonly rdvGateway: RdvGateway) {}

  public static create(rdvGateway: RdvGateway): ListRdvUseCase {
    return new ListRdvUseCase(rdvGateway);
  }

  public async execute(userId: string) {
    const rdvs = await this.rdvGateway.listForUser(userId);
    return rdvs.map((r) => r.toPublic());
  }
}
