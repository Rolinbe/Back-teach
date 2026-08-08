// src/usecases/certificat_usecase/generate.certificat.usecase.ts

import type { CertificatGateway } from "../../domain/gateways/certificat.gateway.js";
import type { GamificationGateway } from "../../domain/gateways/gamification.gateway.js";
import { XP_REWARDS } from "../../shared/constant.js";

export class GenerateCertificatUseCase {
  private constructor(
    private readonly certificatGateway: CertificatGateway,
    private readonly gamificationGateway?: GamificationGateway
  ) {}

  public static create(
    certificatGateway: CertificatGateway,
    gamificationGateway?: GamificationGateway
  ): GenerateCertificatUseCase {
    return new GenerateCertificatUseCase(certificatGateway, gamificationGateway);
  }

  public async execute(enrollmentId: string, userId: string) {
    if (!enrollmentId || !userId) {
      throw new Error("Les paramètres sont incomplets");
    }

    const certificat = await this.certificatGateway.generateForEnrollment(enrollmentId, userId);

    // RG-GAM-002 : récompenser la fin de formation
    if (this.gamificationGateway) {
      try {
        await this.gamificationGateway.awardXp(userId, XP_REWARDS.FORMATION_TERMINEE, "FORMATION_TERMINEE");
      } catch (error: any) {
        console.error("❌ [GenerateCertificatUseCase] Échec attribution XP:", error?.message);
      }
    }

    return certificat.toPublic();
  }
}
