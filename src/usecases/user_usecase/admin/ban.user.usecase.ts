// src/usecases/user_usecase/admin/ban.user.usecase.ts

import type { UserGateway } from "../../../domain/gateways/user_gateway.js";
import type { RefreshTokenGateway } from "../../../domain/gateways/refresh.gateway.js";
import { User } from "../../../domain/entities/User.js";

export interface BanUserDTO {
  userId: string;
  adminId: string;
  raison?: string;
}

export class BanUserUseCase {
  private constructor(
    private readonly userGateway: UserGateway,
    private readonly refreshTokenGateway?: RefreshTokenGateway
  ) {}

  public static create(
    userGateway: UserGateway,
    refreshTokenGateway?: RefreshTokenGateway
  ): BanUserUseCase {
    return new BanUserUseCase(userGateway, refreshTokenGateway);
  }

  public async execute(dto: BanUserDTO): Promise<User> {
    const admin = await this.userGateway.findById(dto.adminId);
    if (!admin || admin.role !== "ADMIN") {
      throw new Error("Seul un administrateur peut bannir un utilisateur");
    }

    const user = await this.userGateway.findById(dto.userId);
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    if (dto.adminId === dto.userId) {
      throw new Error("Vous ne pouvez pas bannir votre propre compte");
    }

    if (user.role === "ADMIN") {
      throw new Error("Impossible de bannir un autre administrateur");
    }

    if (dto.raison && dto.raison.trim().length < 5) {
      throw new Error("La raison du bannissement doit contenir au moins 5 caractères");
    }

    const bannedUser = user.update({
      statut: "BANNI",
      lockUntil: null
    });

    const saved = await this.userGateway.update(bannedUser);

    // Révoquer toutes les sessions actives
    if (this.refreshTokenGateway) {
      await this.refreshTokenGateway.revokeAllUserTokens(dto.userId, "Account banned");
    }

    return saved;
  }
}
