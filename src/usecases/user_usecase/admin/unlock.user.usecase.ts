// src/usecases/user_usecase/unlock.user.usecase.ts



import type { UserGateway } from "../../../domain/gateways/user_gateway.js";
import { User } from "../../../domain/entities/User.js";


export interface UnlockUserDTO {
  userId: string;
  adminId: string;
}

export class UnlockUserUseCase {
  private constructor(private readonly userGateway: UserGateway) {}

  public static create(userGateway: UserGateway): UnlockUserUseCase {
    return new UnlockUserUseCase(userGateway);
  }

  public async execute(dto: UnlockUserDTO): Promise<User> {
    // Vérifier l'admin
    const admin = await this.userGateway.findById(dto.adminId);
    if (!admin || admin.role !== "ADMIN") {
      throw new Error("Seul un administrateur peut déverrouiller un compte");
    }

    // Vérifier que l'utilisateur cible existe
    const user = await this.userGateway.findById(dto.userId);
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    // Vérifier que le compte est verrouillé
    if (!user.isLocked()) {
      throw new Error("Ce compte n'est pas verrouillé");
    }

    // Déverrouiller le compte
    const unlockedUser = user.update({ 
      loginAttempts: 0,
      lockUntil: null
    });

    return this.userGateway.update(unlockedUser);
  }
}