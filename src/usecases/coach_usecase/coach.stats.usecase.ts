// src/usecases/coach_usecase/coach.stats.usecase.ts

import type { CoachGateway, CoachStats } from "../../domain/gateways/coach.gateway.js";

export class CoachStatsUseCase {
  private constructor(private readonly coachGateway: CoachGateway) {}

  public static create(coachGateway: CoachGateway): CoachStatsUseCase {
    return new CoachStatsUseCase(coachGateway);
  }

  public async execute(coachId: string): Promise<CoachStats> {
    return this.coachGateway.getStats(coachId);
  }
}
