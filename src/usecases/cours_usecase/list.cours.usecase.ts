// src/usecases/cours_usecase/list.cours.usecase.ts

import { PaginatedResult } from "../../shared/constant.js";
import { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import { ListCoursResult, ListCoursFilters } from "../../domain/dtos/cours.dtos.js";
import { TypeCours } from "@prisma/client";
// En haut du fichier, ajoutez l'import
import type { SupportInCoursDTO } from "../../domain/dtos/cours.dtos.js";

export class ListCoursUseCase {
  private constructor(private readonly coursGateway: CoursGateway) {}

  public static create(coursGateway: CoursGateway) {
    return new ListCoursUseCase(coursGateway);
  }

  public async execute(filters: ListCoursFilters = {}): Promise<ListCoursResult> {
    const {
      page = 1,
      limit = 20,
      moduleId,
      typeCours,
      search,
      estGratuit,
      estDebloque,
    } = filters;

    // Validations
    const validatedPage = Math.max(1, page);
    const validatedLimit = Math.min(100, Math.max(1, limit));

    const validTypes = ["THEORIQUE", "PRATIQUE", "QUIZ", "PROJET"];
    if (typeCours && !validTypes.includes(typeCours)) {
      throw new Error(`Type de cours invalide. Valeurs acceptées: ${validTypes.join(", ")}`);
    }

    // Construction des filtres
    const queryFilters: {
      page: number;
      limit: number;
      moduleId?: string;
      typeCours?: TypeCours;
      search?: string;
    } = {
      page: validatedPage,
      limit: validatedLimit,
    };

    if (moduleId !== undefined) {
      queryFilters.moduleId = moduleId;
    }

    if (typeCours !== undefined) {
      queryFilters.typeCours = typeCours as TypeCours;
    }

    if (search !== undefined) {
      queryFilters.search = search;
    }

    // Récupération des cours
    const result = await this.coursGateway.findAll(queryFilters);

    // Filtrage supplémentaire
    let filteredCours = result.data;

    if (estGratuit !== undefined) {
      filteredCours = filteredCours.filter((c) => c.estGratuit === estGratuit);
    }

    if (estDebloque !== undefined) {
      filteredCours = filteredCours.filter((c) => c.estDebloque === estDebloque);
    }

    // ✅ TRANSFORMATION ULTRA SÉCURISÉE
    const coursList = filteredCours.map((cours) => {
      // TypeScript peut penser que supports est undefined, on force la sécurité
      const supportsList = (cours.supports || []) as SupportInCoursDTO[];
      const firstSupport = supportsList.length > 0 ? supportsList[0] : null;
      
      return {
        id: cours.id,
        moduleId: cours.moduleId,
        titre: cours.titre,
        titreMg: cours.titreMg,
        description: cours.description,
        descriptionMg: cours.descriptionMg,
        ordre: cours.ordre,
        dureeMinutes: cours.dureeMinutes,
        typeCours: cours.typeCours,
        resume: cours.resume,
        resumeMg: cours.resumeMg,
        estGratuit: cours.estGratuit,
        estDebloque: cours.estDebloque,
        vueCount: cours.vueCount,
        createdAt: cours.createdAt,
        updatedAt: cours.updatedAt,
        supportId: firstSupport?.id ?? null,
        supportType: firstSupport?.type ?? null,
        supports: supportsList,
      };
    });

    const totalFiltered = coursList.length;
    const totalPages = Math.ceil(totalFiltered / validatedLimit);

    return {
      cours: coursList,
      pagination: {
        total: totalFiltered,
        page: validatedPage,
        limit: validatedLimit,
        totalPages,
        hasNextPage: validatedPage < totalPages,
        hasPrevPage: validatedPage > 1,
      },
    };
  }

  public async findByModuleId(moduleId: string): Promise<ListCoursResult["cours"]> {
    if (!moduleId) {
      throw new Error("L'ID du module est requis");
    }

    const cours = await this.coursGateway.findByModuleId(moduleId);

    // ✅ VERSION ULTRA SÉCURISÉE
    return cours.map((c) => {
      const supportsList = (c.supports || []) as SupportInCoursDTO[];
      const firstSupport = supportsList.length > 0 ? supportsList[0] : null;
      
      return {
        id: c.id,
        moduleId: c.moduleId,
        titre: c.titre,
        titreMg: c.titreMg,
        description: c.description,
        descriptionMg: c.descriptionMg,
        ordre: c.ordre,
        dureeMinutes: c.dureeMinutes,
        typeCours: c.typeCours,
        resume: c.resume,
        resumeMg: c.resumeMg,
        estGratuit: c.estGratuit,
        estDebloque: c.estDebloque,
        vueCount: c.vueCount,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        supportId: firstSupport?.id ?? null,
        supportType: firstSupport?.type ?? null,
        supports: supportsList,
      };
    });
  }

  public async findFreeCours(): Promise<ListCoursResult["cours"]> {
    const result = await this.execute({ estGratuit: true, limit: 100 });
    return result.cours;
  }

  public async findDebloquesForUser(
    userId: string,
    formationId: string
  ): Promise<ListCoursResult["cours"]> {
    if (!userId) {
      throw new Error("L'ID de l'utilisateur est requis");
    }

    if (!formationId) {
      throw new Error("L'ID de la formation est requis");
    }

    const allCours = await this.execute({ estGratuit: true });
    return allCours.cours;
  }
}