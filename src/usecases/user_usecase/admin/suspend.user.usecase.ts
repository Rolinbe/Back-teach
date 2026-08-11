// src/usecases/user_usecase/suspend.user.usecase.ts


import { UserGateway } from "../../../domain/gateways/user_gateway.js";
import type { RefreshTokenGateway } from "../../../domain/gateways/refresh.gateway.js";
import { User } from "../../../domain/entities/User.js";
import { AccountStatus } from "../../../shared/constant.js";

export interface SuspendUserDTO {
  userId: string;
  adminId: string;
  raison: string;
  durationDays?: number;
}

export class SuspendUserUseCase {
  private constructor(
    private readonly userGateway: UserGateway,
    private readonly refreshTokenGateway?: RefreshTokenGateway
  ) {}

  public static create(
    userGateway: UserGateway,
    refreshTokenGateway?: RefreshTokenGateway
  ): SuspendUserUseCase {
    return new SuspendUserUseCase(userGateway, refreshTokenGateway);
  }

  public async execute(dto: SuspendUserDTO): Promise<User> {
    // Vérifier l'admin
    const admin = await this.userGateway.findById(dto.adminId);
    if (!admin || admin.role !== "ADMIN") {
      throw new Error("Seul un administrateur peut suspendre un utilisateur");
    }

    // Vérifier que l'utilisateur cible existe
    const user = await this.userGateway.findById(dto.userId);
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    // Vérifier qu'on ne suspend pas son propre compte
    if (dto.adminId === dto.userId) {
      throw new Error("Vous ne pouvez pas suspendre votre propre compte");
    }

    // Vérifier la raison
    if (!dto.raison || dto.raison.trim().length < 5) {
      throw new Error("La raison de la suspension doit contenir au moins 5 caractères");
    }

    // Calculer la date de fin de suspension
    let lockUntil: Date | null = null;
    if (dto.durationDays) {
      lockUntil = new Date();
      lockUntil.setDate(lockUntil.getDate() + dto.durationDays);
    }

    // Suspendre l'utilisateur
    const suspendedUser = user.update({ 
      statut: "SUSPENDU",
      lockUntil
    });

    const saved = await this.userGateway.update(suspendedUser);

    // Révoquer toutes les sessions actives
    if (this.refreshTokenGateway) {
      await this.refreshTokenGateway.revokeAllUserTokens(dto.userId, "Account suspended");
    }

    return saved;
  }
}