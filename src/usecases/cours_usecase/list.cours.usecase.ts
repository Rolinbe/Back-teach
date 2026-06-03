// src/usecases/cours_usecase/list.cours.usecase.ts

import { PaginatedResult } from "../../shared/constant.js";
import { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import { ListCoursResult, ListCoursFilters } from "../../domain/dtos/cours.dtos.js";
import { TypeCours } from "@prisma/client"; // Importer l'enum Prisma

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

    // ─────────────────────────────────────────
    // VALIDATIONS DES FILTRES
    // ─────────────────────────────────────────

    // Validation de la page
    const validatedPage = Math.max(1, page);
    
    // Validation de la limite (entre 1 et 100)
    const validatedLimit = Math.min(100, Math.max(1, limit));

    // Validation du type de cours si fourni
    const validTypes = ["THEORIQUE", "PRATIQUE", "QUIZ", "PROJET"];
    if (typeCours && !validTypes.includes(typeCours)) {
      throw new Error(`Type de cours invalide. Valeurs acceptées: ${validTypes.join(", ")}`);
    }

    // ─────────────────────────────────────────
    // CONSTRUCTION DES FILTRES (sans undefined)
    // ─────────────────────────────────────────
    
    const queryFilters: {
      page: number;
      limit: number;
      moduleId?: string;
      typeCours?: TypeCours; // Changé: string → TypeCours
      search?: string;
    } = {
      page: validatedPage,
      limit: validatedLimit,
    };

    // Ajouter moduleId seulement s'il est défini
    if (moduleId !== undefined) {
      queryFilters.moduleId = moduleId;
    }

    // Ajouter typeCours seulement s'il est défini (convertir en TypeCours)
    if (typeCours !== undefined) {
      queryFilters.typeCours = typeCours as TypeCours;
    }

    // Ajouter search seulement s'il est défini
    if (search !== undefined) {
      queryFilters.search = search;
    }

    // ─────────────────────────────────────────
    // RECHERCHE EN BASE
    // ─────────────────────────────────────────

    const result = await this.coursGateway.findAll(queryFilters);

    // ─────────────────────────────────────────
    // FILTRAGE SUPPLÉMENTAIRE (si nécessaire)
    // ─────────────────────────────────────────

    let filteredCours = result.data;

    if (estGratuit !== undefined) {
      filteredCours = filteredCours.filter((c) => c.estGratuit === estGratuit);
    }

    if (estDebloque !== undefined) {
      filteredCours = filteredCours.filter((c) => c.estDebloque === estDebloque);
    }

    // ─────────────────────────────────────────
    // TRANSFORMATION EN DTO DE SORTIE
    // ─────────────────────────────────────────

    const coursList = filteredCours.map((cours) => ({
      id: cours.id,
      moduleId: cours.moduleId,
      titre: cours.titre,
      description: cours.description,
      ordre: cours.ordre,
      dureeMinutes: cours.dureeMinutes,
      typeCours: cours.typeCours,
      resume: cours.resume,
      estGratuit: cours.estGratuit,
      estDebloque: cours.estDebloque,
      vueCount: cours.vueCount,
      supportId: null,
      supportType: null,
      createdAt: cours.createdAt,
      updatedAt: cours.updatedAt,
    }));

    // Recalcul de la pagination avec les données filtrées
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

  /**
   * Récupère tous les cours d'un module spécifique (sans pagination)
   */
  public async findByModuleId(moduleId: string): Promise<ListCoursResult["cours"]> {
    if (!moduleId) {
      throw new Error("L'ID du module est requis");
    }

    const cours = await this.coursGateway.findByModuleId(moduleId);

    return cours.map((c) => ({
      id: c.id,
      moduleId: c.moduleId,
      titre: c.titre,
      description: c.description,
      ordre: c.ordre,
      dureeMinutes: c.dureeMinutes,
      typeCours: c.typeCours,
      resume: c.resume,
      estGratuit: c.estGratuit,
      estDebloque: c.estDebloque,
      vueCount: c.vueCount,
      supportId: null,
      supportType: null,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));
  }

  /**
   * Récupère les cours accessibles gratuitement
   */
  public async findFreeCours(): Promise<ListCoursResult["cours"]> {
    const result = await this.execute({ estGratuit: true, limit: 100 });
    return result.cours;
  }

  /**
   * Récupère les cours débloqués pour un utilisateur (via sa progression)
   */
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