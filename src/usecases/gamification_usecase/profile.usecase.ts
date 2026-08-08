// src/usecases/gamification_usecase/profile.usecase.ts

import type { GamificationGateway } from "../../domain/gateways/gamification.gateway.js";

export class GamificationProfileUseCase {
  private constructor(private readonly gamificationGateway: GamificationGateway) {}

  public static create(gamificationGateway: GamificationGateway): GamificationProfileUseCase {
    return new GamificationProfileUseCase(gamificationGateway);
  }

  public async execute(userId: string) {
    return this.gamificationGateway.getProfile(userId);
  }
}
