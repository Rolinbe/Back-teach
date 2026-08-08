// src/usecases/gamification_usecase/list.badges.usecase.ts

import type { GamificationGateway } from "../../domain/gateways/gamification.gateway.js";

export class ListBadgesUseCase {
  private constructor(private readonly gamificationGateway: GamificationGateway) {}

  public static create(gamificationGateway: GamificationGateway): ListBadgesUseCase {
    return new ListBadgesUseCase(gamificationGateway);
  }

  public async execute(userId?: string) {
    return this.gamificationGateway.listBadges(userId);
  }
}
