// src/usecases/user_usecase/user.statistics.usecase.ts

import type { UserGateway } from "../../../domain/gateways/user_gateway.js";
import type { UserStatisticsDTO } from "../../../domain/dtos/user.dtos.js";
import { Role, AccountStatus, Volet } from "../../../shared/constant.js";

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

    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const firstDayOfMonth = new Date();
    firstDayOfMonth.setDate(1);
    firstDayOfMonth.setHours(0, 0, 0, 0);

    // ✅ Initialisation avec valeurs par défaut
    const byRole: Partial<Record<Role, number>> = {};
    const byStatus: Partial<Record<AccountStatus, number>> = {};
    const byVolet: Partial<Record<Volet, number>> = {};

    let activeLastMonth = 0;
    let newThisMonth = 0;
    let emailVerified = 0;

    for (const user of users) {
      // Rôle
      if (!byRole[user.role]) byRole[user.role] = 0;
      byRole[user.role]!++;
      
      // Statut
      if (!byStatus[user.statut]) byStatus[user.statut] = 0;
      byStatus[user.statut]!++;
      
      // Volet
      if (!byVolet[user.volet]) byVolet[user.volet] = 0;
      byVolet[user.volet]!++;
      
      if (user.emailVerifie) emailVerified++;
      
      if (user.derniereConnexion && user.derniereConnexion > oneMonthAgo) {
        activeLastMonth++;
      }
      
      if (user.createdAt > firstDayOfMonth) {
        newThisMonth++;
      }
    }

    // ✅ Compléter les valeurs manquantes avec 0
    const allRoles: Role[] = ["ADMIN", "PEDAGOGIQUE", "FORMATEUR", "MENTOR", "ABONNE"];
    const allStatuses: AccountStatus[] = ["ACTIF", "SUSPENDU", "BLOQUE", "INACTIF", "BANNI"];
    const allVolets: Volet[] = ["BUSINESS", "FREELANCE"];

    const completeByRole = allRoles.reduce((acc, role) => {
      acc[role] = byRole[role] || 0;
      return acc;
    }, {} as Record<Role, number>);

    const completeByStatus = allStatuses.reduce((acc, status) => {
      acc[status] = byStatus[status] || 0;
      return acc;
    }, {} as Record<AccountStatus, number>);

    const completeByVolet = allVolets.reduce((acc, volet) => {
      acc[volet] = byVolet[volet] || 0;
      return acc;
    }, {} as Record<Volet, number>);

    return {
      total: result.total,
      byRole: completeByRole,
      byStatus: completeByStatus,
      byVolet: completeByVolet,
      activeLastMonth,
      newThisMonth,
      emailVerified
    };
  }
}