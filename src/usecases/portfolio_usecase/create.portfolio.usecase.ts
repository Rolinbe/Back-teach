// src/usecases/portfolio_usecase/create.portfolio.usecase.ts

import { PortfolioProject } from "../../domain/entities/PortfolioProject.js";
import type { PortfolioGateway } from "../../domain/gateways/portfolio.gateway.js";

export interface CreatePortfolioInputDTO {
  userId: string;
  titre: string;
  description?: string | undefined;
  url?: string | undefined;
  imageUrl?: string | undefined;
  tags?: string[];
  estPublic?: boolean | undefined;
}

export class CreatePortfolioUseCase {
  private constructor(private readonly portfolioGateway: PortfolioGateway) {}

  public static create(portfolioGateway: PortfolioGateway): CreatePortfolioUseCase {
    return new CreatePortfolioUseCase(portfolioGateway);
  }

  public async execute(dto: CreatePortfolioInputDTO) {
    const project = PortfolioProject.create(dto);
    const saved = await this.portfolioGateway.save(project);
    return saved.toPublic();
  }
}
