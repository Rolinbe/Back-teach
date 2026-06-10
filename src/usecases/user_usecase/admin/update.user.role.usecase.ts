// src/usecases/user_usecase/update.user.role.usecase.ts


import type { UserGateway } from "../../../domain/gateways/user_gateway.js";
import { User } from "../../../domain/entities/User.js";
import { UpdateUserRoleDTO } from "../../../domain/dtos/user.dtos.js";



export class UpdateUserRoleUseCase {
  private constructor(private readonly userGateway: UserGateway) {}

  public static create(userGateway: UserGateway): UpdateUserRoleUseCase {
    return new UpdateUserRoleUseCase(userGateway);
  }

  public async execute(dto: UpdateUserRoleDTO): Promise<User> {
    // Vérifier que l'admin existe
    const admin = await this.userGateway.findById(dto.adminId);
    if (!admin || admin.role !== "ADMIN") {
      throw new Error("Seul un administrateur peut changer les rôles");
    }

    // Vérifier que l'utilisateur cible existe
    const user = await this.userGateway.findById(dto.userId);
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    // Vérifier qu'on ne modifie pas son propre rôle
    if (dto.adminId === dto.userId) {
      throw new Error("Vous ne pouvez pas modifier votre propre rôle");
    }

    // Vérifier que le nouveau rôle est valide
    const validRoles = ["ADMIN", "PEDAGOGIQUE", "FORMATEUR", "MENTOR", "ABONNE"];
    if (!validRoles.includes(dto.role)) {
      throw new Error(`Rôle invalide. Valeurs acceptées: ${validRoles.join(", ")}`);
    }

    // Mettre à jour le rôle
    const updatedUser = user.update({ role: dto.role });
    return this.userGateway.update(updatedUser);
  }
}