// src/usecases/portfolio_usecase/update.portfolio.usecase.ts

import type { PortfolioGateway } from "../../domain/gateways/portfolio.gateway.js";
import { PortfolioProject } from "../../domain/entities/PortfolioProject.js";

export interface UpdatePortfolioInputDTO {
  id: string;
  userId: string;
  titre?: string | undefined;
  description?: string | null | undefined;
  url?: string | null | undefined;
  imageUrl?: string | null | undefined;
  tags?: string[];
  estPublic?: boolean | undefined;
}

export class UpdatePortfolioUseCase {
  private constructor(private readonly portfolioGateway: PortfolioGateway) {}

  public static create(portfolioGateway: PortfolioGateway): UpdatePortfolioUseCase {
    return new UpdatePortfolioUseCase(portfolioGateway);
  }

  public async execute(dto: UpdatePortfolioInputDTO) {
    const existing = await this.portfolioGateway.findById(dto.id);
    if (!existing) {
      throw new Error("Le projet n'existe pas");
    }
    if (existing.userId !== dto.userId) {
      throw new Error("Vous n'êtes pas autorisé à modifier ce projet");
    }

    const updated = PortfolioProject.reconstitute({
      id: existing.id,
      userId: existing.userId,
      titre: dto.titre !== undefined ? dto.titre.trim() : existing.titre,
      description: dto.description !== undefined ? (dto.description?.trim() || null) : (existing.description ?? null),
      url: dto.url !== undefined ? (dto.url?.trim() || null) : (existing.url ?? null),
      imageUrl: dto.imageUrl !== undefined ? (dto.imageUrl?.trim() || null) : (existing.imageUrl ?? null),
      tags: dto.tags !== undefined ? dto.tags.slice(0, 10) : existing.tags,
      estPublic: dto.estPublic !== undefined ? dto.estPublic : existing.estPublic,
      auteur: existing.auteur,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
    });

    if (updated.titre.trim().length < 3) {
      throw new Error("Le titre du projet doit contenir au moins 3 caractères");
    }

    const saved = await this.portfolioGateway.update(updated);
    return saved.toPublic();
  }
}
