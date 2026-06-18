// src/usecases/formation_usecase/list.user.formations.usecase.ts

import type { FormationGateway } from "../../domain/gateways/formation.gateway.js";
import type { FormationQueryFilters } from "../../domain/gateways/formation.gateway.js";
import type { FormationNiveau, FormationStatus, PaginatedResult, Volet } from "../../shared/constant.js";
import type { Formation } from "../../domain/entities/Formation.js";

export interface ListUserFormationsFilters {
    page?: number;
    limit?: number;
    search?: string;
    volet?: Volet;
    statut?: FormationStatus;
    niveau?: FormationNiveau;
    sortBy?: "createdAt" | "titre" | "volet" | "niveau" | "statut" | "dureeEstimee";
    sortOrder?: "asc" | "desc";
}

export class ListUserFormationsUseCase {
    private constructor(
        private readonly formationGateway: FormationGateway
    ) {}

    public static create(formationGateway: FormationGateway) {
        return new ListUserFormationsUseCase(formationGateway);
    }

    public async execute(
        userId: string,
        filters: ListUserFormationsFilters = {}
    ): Promise<PaginatedResult<Formation>> {
        if (!userId) {
            throw new Error("Utilisateur non authentifié");
        }

        // ✅ Construction des filtres avec createurId
        const safeFilters: FormationQueryFilters = {
            page: filters.page ? Number(filters.page) : 1,
            limit: filters.limit ? Number(filters.limit) : 12,
            createurId: userId, // ✅ Filtre clé

            ...(filters.search ? { search: filters.search } : {}),
            ...(filters.volet ? { volet: filters.volet as Volet } : {}),
            ...(filters.statut ? { statut: filters.statut as FormationStatus } : {}),
            ...(filters.niveau ? { niveau: filters.niveau as FormationNiveau } : {}),

            // ✅ Tri avec support des champs supplémentaires
            ...(filters.sortBy ? { sortBy: filters.sortBy as any } : {}),
            ...(filters.sortOrder ? { sortOrder: filters.sortOrder } : {})
        };

        return await this.formationGateway.findAll(safeFilters);
    }
}