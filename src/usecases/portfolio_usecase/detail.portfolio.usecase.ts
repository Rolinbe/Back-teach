// src/usecases/portfolio_usecase/detail.portfolio.usecase.ts

import type { PortfolioGateway } from "../../domain/gateways/portfolio.gateway.js";

export class DetailPortfolioUseCase {
  private constructor(private readonly portfolioGateway: PortfolioGateway) {}

  public static create(portfolioGateway: PortfolioGateway): DetailPortfolioUseCase {
    return new DetailPortfolioUseCase(portfolioGateway);
  }

  public async execute(id: string) {
    const project = await this.portfolioGateway.findById(id);
    if (!project) {
      throw new Error("Le projet n'existe pas");
    }
    return project.toPublic();
  }
}
