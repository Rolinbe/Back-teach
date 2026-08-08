// src/usecases/portfolio_usecase/list.portfolio.usecase.ts

import type { PortfolioGateway } from "../../domain/gateways/portfolio.gateway.js";

export class ListPortfolioUseCase {
  private constructor(private readonly portfolioGateway: PortfolioGateway) {}

  public static create(portfolioGateway: PortfolioGateway): ListPortfolioUseCase {
    return new ListPortfolioUseCase(portfolioGateway);
  }

  public async listMine(userId: string) {
    const projects = await this.portfolioGateway.listForUser(userId);
    return { projects: projects.map((p) => p.toPublic()) };
  }

  public async listPublic(page = 1, limit = 12) {
    const safePage = Number.isInteger(page) && page > 0 ? page : 1;
    const safeLimit = Number.isInteger(limit) && limit > 0 && limit <= 100 ? limit : 12;
    const result = await this.portfolioGateway.listPublic(safePage, safeLimit);
    return {
      projects: result.projects.map((p) => p.toPublic()),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  }
}
