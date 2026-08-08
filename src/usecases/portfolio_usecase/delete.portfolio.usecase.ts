// src/usecases/portfolio_usecase/delete.portfolio.usecase.ts

import type { PortfolioGateway } from "../../domain/gateways/portfolio.gateway.js";

export class DeletePortfolioUseCase {
  private constructor(private readonly portfolioGateway: PortfolioGateway) {}

  public static create(portfolioGateway: PortfolioGateway): DeletePortfolioUseCase {
    return new DeletePortfolioUseCase(portfolioGateway);
  }

  public async execute(id: string, userId: string, isModerator = false) {
    const existing = await this.portfolioGateway.findById(id);
    if (!existing) {
      throw new Error("Le projet n'existe pas");
    }
    if (!isModerator && existing.userId !== userId) {
      throw new Error("Vous n'êtes pas autorisé à supprimer ce projet");
    }
    await this.portfolioGateway.delete(id);
    return { id, deleted: true };
  }
}
