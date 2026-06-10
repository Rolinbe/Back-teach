// src/usecases/user_usecase/delete.user.usecase.ts

import type { UserGateway } from "../../../domain/gateways/user_gateway.js";
import type { DeleteUserDTO } from "../../../domain/dtos/user.dtos.js";

export class DeleteUserUseCase {
  private constructor(private readonly userGateway: UserGateway) {}

  public static create(userGateway: UserGateway): DeleteUserUseCase {
    return new DeleteUserUseCase(userGateway);
  }

  public async execute(dto: DeleteUserDTO): Promise<void> {
    // Vérifier que l'admin existe
    const admin = await this.userGateway.findById(dto.adminId);
    if (!admin || admin.role !== "ADMIN") {
      throw new Error("Seul un administrateur peut supprimer un utilisateur");
    }

    // Vérifier que l'utilisateur cible existe
    const user = await this.userGateway.findById(dto.userId);
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    // Vérifier qu'on ne supprime pas son propre compte
    if (dto.adminId === dto.userId) {
      throw new Error("Vous ne pouvez pas supprimer votre propre compte");
    }

    // Supprimer l'utilisateur
    await this.userGateway.delete(dto.userId);
  }
}