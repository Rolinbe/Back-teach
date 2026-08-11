// src/usecases/rendu_usecase/corriger.rendu.usecase.ts

import type { RenduGateway, RenduDTO } from "../../domain/gateways/rendu.gateway.js";
import type { NotificationGateway } from "../../domain/gateways/notification.gateway.js";

export interface CorrigerRenduInput {
  mentorId: string;
  renduId: string;
  note: number;
  feedback: string;
}

export class CorrigerRenduUseCase {
  private constructor(
    private readonly renduGateway: RenduGateway,
    private readonly notificationGateway: NotificationGateway
  ) {}

  public static create(
    renduGateway: RenduGateway,
    notificationGateway: NotificationGateway
  ): CorrigerRenduUseCase {
    return new CorrigerRenduUseCase(renduGateway, notificationGateway);
  }

  public async execute(dto: CorrigerRenduInput): Promise<RenduDTO> {
    const rendu = await this.renduGateway.corriger(dto.renduId, dto.mentorId, {
      note: dto.note,
      feedback: dto.feedback,
    });
    if (!rendu) {
      throw new Error("Rendu non trouvé");
    }

    try {
      await this.notificationGateway.createCustomNotification({
        userId: rendu.apprenantId,
        type: "MENTOR",
        title: "Rendu corrigé",
        message: `Ton rendu « ${rendu.titre} » a été corrigé : ${rendu.note?.toFixed(1) ?? "-"}/20.`,
        action: "RENDU",
        metadata: { renduId: rendu.id },
      });
    } catch (error: any) {
      console.error("❌ [CorrigerRenduUseCase] Échec notification apprenant:", error?.message);
    }

    return rendu;
  }
}
