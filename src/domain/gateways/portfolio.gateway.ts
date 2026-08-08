// src/domain/gateways/portfolio.gateway.ts
import { PortfolioProject } from "../entities/PortfolioProject.js";

export interface PortfolioGateway {
  save(project: PortfolioProject): Promise<PortfolioProject>;
  update(project: PortfolioProject): Promise<PortfolioProject>;
  findById(id: string): Promise<PortfolioProject | null>;
  listForUser(userId: string): Promise<PortfolioProject[]>;
  listPublic(page?: number, limit?: number): Promise<{
    projects: PortfolioProject[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  delete(id: string): Promise<void>;
}
