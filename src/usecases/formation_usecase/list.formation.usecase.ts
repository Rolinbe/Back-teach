// usecases/formation_usecase/list.formation.usecase.ts

import type { FormationGateway } from "../../domain/gateways/formation.gateway.js";
import type { FormationQueryFilters } from "../../domain/gateways/formation.gateway.js";
import type { FormationNiveau, FormationStatus, PaginatedResult, Volet } from "../../shared/constant.js";
import type { Formation } from "../../domain/entities/Formation.js";

export class ListFormationUseCase {

    private constructor(
        private readonly formationGateway: FormationGateway
    ) {}

    public static create(formationGateway: FormationGateway) {
        return new ListFormationUseCase(formationGateway);
    }

  public async execute(
    filters: FormationQueryFilters
): Promise<PaginatedResult<Formation>> {

    const safeFilters: FormationQueryFilters = {
        page: filters.page ? Number(filters.page) : 1,
        limit: filters.limit ? Number(filters.limit) : 12,

        ...(filters.search ? { search: filters.search } : {}),

        ...(filters.volet ? { volet: filters.volet as Volet } : {}),
        ...(filters.statut ? { statut: filters.statut as FormationStatus } : {}),
        ...(filters.niveau ? { niveau: filters.niveau as FormationNiveau } : {}),

        ...(filters.sortBy ? { sortBy: filters.sortBy } : {}),
        ...(filters.sortOrder ? { sortOrder: filters.sortOrder } : {})
    };

    return await this.formationGateway.findAll(safeFilters);
}
}