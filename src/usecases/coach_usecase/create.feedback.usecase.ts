// src/usecases/coach_usecase/create.feedback.usecase.ts

import type { CoachGateway } from "../../domain/gateways/coach.gateway.js";
import type { FeedbackGateway } from "../../domain/gateways/feedback.gateway.js";
import type { NotificationGateway } from "../../domain/gateways/notification.gateway.js";

export interface CreateFeedbackInputDTO {
  coachId: string;
  apprenantId: string;
  formationId?: string | null;
  contenu: string;
}

export class CreateFeedbackUseCase {
  private constructor(
    private readonly feedbackGateway: FeedbackGateway,
    private readonly coachGateway: CoachGateway,
    private readonly notificationGateway: NotificationGateway
  ) {}

  public static create(
    feedbackGateway: FeedbackGateway,
    coachGateway: CoachGateway,
    notificationGateway: NotificationGateway
  ): CreateFeedbackUseCase {
    return new CreateFeedbackUseCase(feedbackGateway, coachGateway, notificationGateway);
  }

  public async execute(dto: CreateFeedbackInputDTO) {
    if (!dto.contenu || String(dto.contenu).trim().length < 3) {
      throw new Error("Le feedback doit contenir au moins 3 caractères");
    }

    if (!dto.apprenantId) {
      throw new Error("L'apprenant est requis");
    }

    const isCoachOf = await this.coachGateway.isCoachOf(dto.coachId, dto.apprenantId);
    if (!isCoachOf) {
      throw new Error("Cet apprenant n'est pas lié à ce coach");
    }

    const saved = await this.feedbackGateway.create({
      coachId: dto.coachId,
      apprenantId: dto.apprenantId,
      formationId: dto.formationId ?? null,
      contenu: String(dto.contenu).trim(),
    });

    try {
      await this.notificationGateway.createCustomNotification({
        userId: dto.apprenantId,
        type: "MENTOR",
        title: "Nouveau retour de votre coach",
        message: `${saved.coachNom} vous a envoyé un retour personnalisé.`,
        action: "FEEDBACK",
        metadata: { feedbackId: saved.id, coachId: dto.coachId },
      });
    } catch (error: any) {
      console.error("❌ [CreateFeedbackUseCase] Échec notification feedback:", error?.message);
    }

    return saved;
  }
}
