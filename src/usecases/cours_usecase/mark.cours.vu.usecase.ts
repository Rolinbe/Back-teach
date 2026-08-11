// src/usecases/cours_usecase/mark.cours.vu.usecase.ts

import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import type { GamificationGateway } from "../../domain/gateways/gamification.gateway.js";
import { XP_REWARDS } from "../../shared/constant.js";

export class MarkCoursVuUseCase {
  private constructor(
    private readonly coursGateway: CoursGateway,
    private readonly gamificationGateway?: GamificationGateway
  ) {}

  public static create(
    coursGateway: CoursGateway,
    gamificationGateway?: GamificationGateway
  ): MarkCoursVuUseCase {
    return new MarkCoursVuUseCase(coursGateway, gamificationGateway);
  }

  public async execute(coursId: string, userId: string) {
    if (!coursId) {
      throw new Error("L'ID du cours est requis");
    }
    if (!userId) {
      throw new Error("Authentification requise");
    }

    // Récompense uniquement à la première complétion (évite le farming d'XP)
    const etaitDejaLu = await this.coursGateway.estCoursLu(coursId, userId);

    const result = await this.coursGateway.marquerCoursLu(coursId, userId);

    // RG-GAM-003 : récompenser la lecture d'un cours (une seule fois à la complétion)
    if (this.gamificationGateway && result.lu && !etaitDejaLu) {
      try {
        await this.gamificationGateway.awardXp(userId, XP_REWARDS.COURS_VU, "COURS_VU");
      } catch (error: any) {
        console.error("❌ [MarkCoursVuUseCase] Échec attribution XP:", error?.message);
      }
    }

    return {
      coursId,
      lu: result.lu,
      pourcentage: result.pourcentage,
    };
  }
}
