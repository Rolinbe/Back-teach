// src/usecases/support_usecase/list.support.usecase.ts

import { Support } from "../../domain/entities/Support.js";
import { SupportGateway, SupportQueryFilters } from "../../domain/gateways/support.gateway.js";
import { AccessLevel, PaginatedResult, SupportStatus, TypeSupport } from "../../shared/constant.js";

export interface ListSupportWithCoursResult {
  support: Support;
  cours?: {
    id: string;
    titre: string;
    typeCours: string;
    ordre: number;
  };
}

export class ListSupportUsecase {
  private constructor(private readonly supportGateway: SupportGateway) {}

  public static create(supportGateway: SupportGateway) {
    return new ListSupportUsecase(supportGateway);
  }

  public async execute(
    filters: SupportQueryFilters
  ): Promise<PaginatedResult<Support>> {
    // Construction sécurisée des filtres
    const safeFilters: SupportQueryFilters = {
      page: filters.page ? Number(filters.page) : 1,
      limit: filters.limit ? Number(filters.limit) : 12,
    };

    // Ajout des filtres optionnels (uniquement s'ils sont définis)
    if (filters.search) {
      safeFilters.search = filters.search;
    }

    if (filters.type) {
      safeFilters.type = filters.type as TypeSupport;
    }

    if (filters.status) {
      safeFilters.status = filters.status as SupportStatus;
    }

    if (filters.coursId) {
      safeFilters.coursId = filters.coursId;
    }

    if (filters.formationId) {
      safeFilters.formationId = filters.formationId;
    }

    if (filters.includeContext) {
      safeFilters.includeContext = filters.includeContext;
    }

    if (filters.sortBy) {
      safeFilters.sortBy = filters.sortBy;
    }

    if (filters.sortOrder) {
      safeFilters.sortOrder = filters.sortOrder;
    }

    return await this.supportGateway.findAll(safeFilters);
  }

  /**
   * Liste les supports par cours (filtrage par coursId)
   */
  public async executeByCoursId(coursId: string): Promise<Support[]> {
    if (!coursId) {
      throw new Error("L'ID du cours est requis");
    }

    const result = await this.supportGateway.findAll({
      coursId,
      page: 1,
      limit: 100,
    });

    return result.data;
  }

  /**
   * Liste les supports d'un type spécifique
   */
  public async executeByType(type: TypeSupport): Promise<Support[]> {
    if (!type) {
      throw new Error("Le type de support est requis");
    }

    const result = await this.supportGateway.findAll({
      type,
      page: 1,
      limit: 100,
    });

    return result.data;
  }
}