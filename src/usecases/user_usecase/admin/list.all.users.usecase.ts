// src/usecases/user_usecase/admin/list.all.users.usecase.ts

import type { UserGateway, UserQueryFilters } from "../../../domain/gateways/user_gateway.js";

export interface ListAllUsersParams {
  page: number;
  limit: number;
  role?: string | undefined;
  statut?: string | undefined;
  volet?: string | undefined;
  search?: string | undefined;
  sortBy?: "createdAt" | "nom" | "email" | "role" | "derniereConnexion" | "updatedAt" | undefined;
  sortOrder?: "asc" | "desc" | undefined;
}

export interface ListAllUsersResult {
  users: Array<{
    id: string;
    nom: string;
    prenom: string;
    email: string;
    role: string;
    statut: string;
    volet: string | null;
    createdAt: Date;
  }>;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class ListAllUsersUseCase {
  private constructor(private readonly userGateway: UserGateway) {}

  public static create(userGateway: UserGateway): ListAllUsersUseCase {
    return new ListAllUsersUseCase(userGateway);
  }

  public async execute(
    adminId: string,
    params: ListAllUsersParams
  ): Promise<ListAllUsersResult> {
    const admin = await this.userGateway.findById(adminId);

    if (!admin || !["ADMIN", "PEDAGOGIQUE"].includes(admin.role)) {
      throw new Error("Accès non autorisé");
    }

    const filters: UserQueryFilters = {
      search: params.search,
      role: params.role as UserQueryFilters["role"],
      statut: params.statut as UserQueryFilters["statut"],
      volet: params.volet as UserQueryFilters["volet"],
      sortBy: params.sortBy ?? "createdAt",
      sortOrder: params.sortOrder ?? "desc",
    };

    const result = await this.userGateway.findAll(params.page, params.limit, filters);

    return {
      users: result.users.map((u) => ({
        id: u.id,
        nom: u.nom,
        prenom: u.prenom,
        email: u.email,
        role: u.role,
        statut: u.statut,
        volet: u.volet ?? null,
        createdAt: u.createdAt,
      })),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  }
}