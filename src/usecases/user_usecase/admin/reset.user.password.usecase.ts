// src/usecases/user_usecase/reset.user.password.usecase.ts

import { User } from "../../../domain/entities/User.js";
import { UserGateway } from "../../../domain/gateways/user_gateway.js";
import { HashGateway } from "../../../domain/gateways/hash.gateway.js";
import crypto from "crypto";

export interface ResetUserPasswordDTO {
  userId: string;
  adminId: string;
}

export interface ResetUserPasswordOutputDTO {
  user: User;
  temporaryPassword: string;
}

export class ResetUserPasswordUseCase {
  private constructor(
    private readonly userGateway: UserGateway,
    private readonly hashGateway: HashGateway
  ) {}

  public static create(
    userGateway: UserGateway,
    hashGateway: HashGateway
  ): ResetUserPasswordUseCase {
    return new ResetUserPasswordUseCase(userGateway, hashGateway);
  }

  public async execute(dto: ResetUserPasswordDTO): Promise<ResetUserPasswordOutputDTO> {
    // Vérifier l'admin
    const admin = await this.userGateway.findById(dto.adminId);
    if (!admin || admin.role !== "ADMIN") {
      throw new Error("Seul un administrateur peut réinitialiser les mots de passe");
    }

    // Vérifier que l'utilisateur cible existe
    const user = await this.userGateway.findById(dto.userId);
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    // Générer un mot de passe temporaire
    const temporaryPassword = crypto.randomBytes(8).toString('hex');
    
    // Hacher le mot de passe temporaire
    const hashedPassword = await this.hashGateway.hash(temporaryPassword);
    
    // Mettre à jour le mot de passe
    const updatedUser = user.update({ password: hashedPassword });
    const savedUser = await this.userGateway.update(updatedUser);

    return {
      user: savedUser,
      temporaryPassword
    };
  }
}