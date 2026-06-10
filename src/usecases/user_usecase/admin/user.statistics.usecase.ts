// src/usecases/user_usecase/user.statistics.usecase.ts

import type { UserGateway } from "../../../domain/gateways/user_gateway.js";
import type { UserStatisticsDTO } from "../../../domain/dtos/user.dtos.js";
import { Role, AccountStatus, Volet, ACCOUNTSTATUS } from "../../../shared/constant.js";

export class UserStatisticsUseCase {
  private constructor(private readonly userGateway: UserGateway) {}

  public static create(userGateway: UserGateway): UserStatisticsUseCase {
    return new UserStatisticsUseCase(userGateway);
  }

  public async execute(adminId: string): Promise<UserStatisticsDTO> {
    // Vérifier l'admin
    const admin = await this.userGateway.findById(adminId);
    if (!admin || (admin.role !== "ADMIN" && admin.role !== "PEDAGOGIQUE")) {
      throw new Error("Accès non autorisé");
    }

    // Récupérer tous les utilisateurs
    const result = await this.userGateway.findAll(1, 10000);
    const users = result.users;

    const now = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const firstDayOfMonth = new Date();
    firstDayOfMonth.setDate(1);
    firstDayOfMonth.setHours(0, 0, 0, 0);

    // ✅ Initialisation correcte des records avec les valeurs de l'enum
    const byRole: Record<Role, number> = {
      ADMIN: 0,
      PEDAGOGIQUE: 0,
      FORMATEUR: 0,
      MENTOR: 0,
      ABONNE: 0
    };

    const byStatus: Record<AccountStatus, number> = {
      [ACCOUNTSTATUS.ACTIF]: 0,
      [ACCOUNTSTATUS.SUSPENDU]: 0,
      [ACCOUNTSTATUS.BLOQUE]: 0,
      [ACCOUNTSTATUS.INACTIF]: 0
    };

    const byVolet: Record<Volet, number> = {
      BUSINESS: 0,
      FREELANCE: 0
    };

    let activeLastMonth = 0;
    let newThisMonth = 0;
    let emailVerified = 0;

    for (const user of users) {
      byRole[user.role]++;
      byStatus[user.statut]++;
      byVolet[user.volet]++;
      
      if (user.emailVerifie) emailVerified++;
      
      if (user.derniereConnexion && user.derniereConnexion > oneMonthAgo) {
        activeLastMonth++;
      }
      
      if (user.createdAt > firstDayOfMonth) {
        newThisMonth++;
      }
    }

    return {
      total: result.total,
      byRole,
      byStatus,
      byVolet,
      activeLastMonth,
      newThisMonth,
      emailVerified
    };
  }
}