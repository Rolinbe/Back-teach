// src/usecases/cours_usecase/save.support.progression.usecase.ts

import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";

export interface SaveSupportProgressionInputDTO {
  coursId: string;
  supportId: string;
  userId: string;
  positionSecondes: number;
  termine: boolean;
}

export class SaveSupportProgressionUseCase {
  private constructor(private readonly coursGateway: CoursGateway) {}

  public static create(coursGateway: CoursGateway): SaveSupportProgressionUseCase {
    return new SaveSupportProgressionUseCase(coursGateway);
  }

  public async execute(dto: SaveSupportProgressionInputDTO) {
    if (!dto.coursId || !dto.supportId) {
      throw new Error("Le cours et le support sont requis");
    }
    if (dto.positionSecondes === undefined || dto.positionSecondes === null || dto.positionSecondes < 0) {
      throw new Error("La position de lecture est invalide");
    }

    const saved = await this.coursGateway.sauvegarderSupportProgression(
      dto.coursId,
      dto.supportId,
      dto.userId,
      { positionSecondes: dto.positionSecondes, termine: Boolean(dto.termine) },
    );

    // Visionnage complet → le cours est marqué comme lu
    if (Boolean(dto.termine)) {
      try {
        await this.coursGateway.marquerCoursLu(dto.coursId, dto.userId);
      } catch (error: any) {
        console.error("❌ [SaveSupportProgressionUseCase] Échec marquage cours lu:", error?.message);
      }
    }

    return {
      supportId: saved.supportId,
      positionSecondes: saved.positionSecondes,
      termine: saved.termine,
    };
  }
}
