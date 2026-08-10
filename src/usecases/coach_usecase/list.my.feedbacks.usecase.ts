// src/usecases/coach_usecase/list.my.feedbacks.usecase.ts

import type { FeedbackGateway } from "../../domain/gateways/feedback.gateway.js";

export class ListMyFeedbacksUseCase {
  private constructor(private readonly feedbackGateway: FeedbackGateway) {}

  public static create(feedbackGateway: FeedbackGateway): ListMyFeedbacksUseCase {
    return new ListMyFeedbacksUseCase(feedbackGateway);
  }

  public async execute(apprenantId: string) {
    const feedbacks = await this.feedbackGateway.findAllForApprenant(apprenantId);
    return feedbacks.map((f) => ({
      id: f.id,
      coachId: f.coachId,
      coachNom: f.coachNom,
      apprenantId: f.apprenantId,
      apprenantNom: f.apprenantNom,
      formationId: f.formationId,
      formationTitre: f.formationTitre,
      contenu: f.contenu,
      createdAt: f.createdAt.toISOString(),
    }));
  }
}
