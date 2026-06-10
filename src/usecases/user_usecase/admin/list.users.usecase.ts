// src/usecases/user_usecase/list.users.usecase.ts

import type { UserGateway } from "../../../domain/gateways/user_gateway.js";
import type { ListUsersQueryDTO, ListUsersResponseDTO, UserPublicDTO } from "../../../domain/dtos/user.dtos.js";

export class ListUsersUseCase {
  private constructor(private readonly userGateway: UserGateway) {}

  public static create(userGateway: UserGateway): ListUsersUseCase {
    return new ListUsersUseCase(userGateway);
  }

  public async execute(adminId: string, query: ListUsersQueryDTO = {}): Promise<ListUsersResponseDTO> {
    // Vérifier que l'admin existe et a les droits
    const admin = await this.userGateway.findById(adminId);
    if (!admin || (admin.role !== "ADMIN" && admin.role !== "PEDAGOGIQUE")) {
      throw new Error("Accès non autorisé");
    }

    const {
      page = 1,
      limit = 20,
      search,
      role,
      statut,
      volet,
      sortBy = "createdAt",
      sortOrder = "desc"
    } = query;

    // ✅ DÉFINIR LES VARIABLES MANQUANTES
    const validatedPage = Math.max(1, page);
    const validatedLimit = Math.min(100, Math.max(1, limit));

    // Filtrer les propriétés undefined
    const filters = {
      ...(search !== undefined && { search }),
      ...(role !== undefined && { role }),
      ...(statut !== undefined && { statut }),
      ...(volet !== undefined && { volet }),
      ...(sortBy !== undefined && { sortBy }),
      ...(sortOrder !== undefined && { sortOrder })
    };

    const result = await this.userGateway.findAll(validatedPage, validatedLimit, filters);

    const users: UserPublicDTO[] = result.users.map((user) => ({
      id: user.id,
      email: user.email,
      nom: user.nom,
      prenom: user.prenom,
      pseudo: user.pseudo ?? null,
      telephone: user.telephone ?? null,
      role: user.role,
      volet: user.volet,
      statut: user.statut,
      emailVerifie: user.emailVerifie,
      photoUrl: user.photoUrl ?? null,
      niveauGlobal: user.niveauGlobal,
      noteMoyenne: user.noteMoyenne ?? null,
      derniereConnexion: user.derniereConnexion ?? null,
      createdAt: user.createdAt
    }));

    return {
      users,
      total: result.total,
      page: validatedPage,
      limit: validatedLimit,
      totalPages: result.totalPages
    };
  }
}