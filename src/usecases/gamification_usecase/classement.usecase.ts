// src/usecases/gamification_usecase/classement.usecase.ts

import type { GamificationGateway } from "../../domain/gateways/gamification.gateway.js";

export class GamificationClassementUseCase {
  private constructor(private readonly gamificationGateway: GamificationGateway) {}

  public static create(gamificationGateway: GamificationGateway): GamificationClassementUseCase {
    return new GamificationClassementUseCase(gamificationGateway);
  }

  public async execute(limit = 10) {
    return this.gamificationGateway.classement(limit);
  }
}
