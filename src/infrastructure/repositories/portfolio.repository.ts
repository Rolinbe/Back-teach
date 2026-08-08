// src/infrastructure/repositories/portfolio.repository.ts

import type { PrismaClient } from "@prisma/client";

import { PortfolioProject } from "../../domain/entities/PortfolioProject.js";
import type { PortfolioGateway } from "../../domain/gateways/portfolio.gateway.js";
import { withRetry } from "./prisma.util.js";

const auteurSelect = {
  select: {
    id: true,
    prenom: true,
    nom: true,
    pseudo: true,
  },
} as const;

export class PortfolioRepositoryPrisma implements PortfolioGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new PortfolioRepositoryPrisma(prisma);
  }

  private toDomain(raw: any): PortfolioProject {
    return PortfolioProject.reconstitute({
      id: raw.id,
      userId: raw.userId,
      titre: raw.titre,
      description: raw.description,
      url: raw.url,
      imageUrl: raw.imageUrl,
      tags: raw.tags ?? [],
      estPublic: raw.estPublic,
      auteur: raw.user
        ? { id: raw.user.id, prenom: raw.user.prenom, nom: raw.user.nom, pseudo: raw.user.pseudo }
        : null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  public async save(project: PortfolioProject): Promise<PortfolioProject> {
    return withRetry(async () => {
      const created = await this.prisma.portfolioProject.create({
        data: {
          id: project.id,
          userId: project.userId,
          titre: project.titre,
          description: project.description ?? null,
          url: project.url ?? null,
          imageUrl: project.imageUrl ?? null,
          tags: project.tags,
          estPublic: project.estPublic,
        },
        include: { user: auteurSelect },
      });
      return this.toDomain(created);
    });
  }

  public async update(project: PortfolioProject): Promise<PortfolioProject> {
    return withRetry(async () => {
      const updated = await this.prisma.portfolioProject.update({
        where: { id: project.id },
        data: {
          titre: project.titre,
          description: project.description ?? null,
          url: project.url ?? null,
          imageUrl: project.imageUrl ?? null,
          tags: project.tags,
          estPublic: project.estPublic,
        },
        include: { user: auteurSelect },
      });
      return this.toDomain(updated);
    });
  }

  public async findById(id: string): Promise<PortfolioProject | null> {
    return withRetry(async () => {
      const raw = await this.prisma.portfolioProject.findUnique({
        where: { id },
        include: { user: auteurSelect },
      });
      return raw ? this.toDomain(raw) : null;
    });
  }

  public async listForUser(userId: string): Promise<PortfolioProject[]> {
    return withRetry(async () => {
      const raw = await this.prisma.portfolioProject.findMany({
        where: { userId },
        include: { user: auteurSelect },
        orderBy: { createdAt: "desc" as const },
      });
      return raw.map((p) => this.toDomain(p));
    });
  }

  public async listPublic(page = 1, limit = 12): Promise<{
    projects: PortfolioProject[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return withRetry(async () => {
      const total = await this.prisma.portfolioProject.count({ where: { estPublic: true } });
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const raw = await this.prisma.portfolioProject.findMany({
        where: { estPublic: true },
        include: { user: auteurSelect },
        orderBy: { createdAt: "desc" as const },
        skip: (page - 1) * limit,
        take: limit,
      });
      return {
        projects: raw.map((p) => this.toDomain(p)),
        total,
        page,
        limit,
        totalPages,
      };
    });
  }

  public async delete(id: string): Promise<void> {
    return withRetry(async () => {
      await this.prisma.portfolioProject.delete({ where: { id } });
    });
  }
}
