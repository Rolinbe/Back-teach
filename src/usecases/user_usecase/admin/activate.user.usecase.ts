// src/usecases/user_usecase/activate.user.usecase.ts


import { ActivateUserDTO } from "../../../domain/dtos/user.dtos.js";

import type { UserGateway } from "../../../domain/gateways/user_gateway.js";
import { User } from "../../../domain/entities/User.js";
import { AccountStatus } from "../../../shared/constant.js";
export class ActivateUserUseCase {
  private constructor(private readonly userGateway: UserGateway) {}

  public static create(userGateway: UserGateway): ActivateUserUseCase {
    return new ActivateUserUseCase(userGateway);
  }

  public async execute(dto: ActivateUserDTO): Promise<User> {
    // Vérifier l'admin
    const admin = await this.userGateway.findById(dto.adminId);
    if (!admin || admin.role !== "ADMIN") {
      throw new Error("Seul un administrateur peut activer un utilisateur");
    }

    // Vérifier que l'utilisateur cible existe
    const user = await this.userGateway.findById(dto.userId);
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    // Activer l'utilisateur
    const activatedUser = user.update({ 
      statut: "ACTIF",
      lockUntil: null
    });

    return this.userGateway.update(activatedUser);
  }
}