// src/usecases/coach_usecase/search.apprenants.usecase.ts

import type { CoachGateway } from "../../domain/gateways/coach.gateway.js";

export class SearchApprenantsUseCase {
  private constructor(private readonly coachGateway: CoachGateway) {}

  public static create(coachGateway: CoachGateway): SearchApprenantsUseCase {
    return new SearchApprenantsUseCase(coachGateway);
  }

  public async execute(query: string) {
    const q = (query ?? "").trim();
    if (q.length < 2) {
      return [];
    }
    return this.coachGateway.searchApprenants(q);
  }
}
