// src/usecases/coach_usecase/list.feedbacks.usecase.ts

import type { FeedbackGateway } from "../../domain/gateways/feedback.gateway.js";

export class ListFeedbacksUseCase {
  private constructor(private readonly feedbackGateway: FeedbackGateway) {}

  public static create(feedbackGateway: FeedbackGateway): ListFeedbacksUseCase {
    return new ListFeedbacksUseCase(feedbackGateway);
  }

  public async execute(coachId: string) {
    const feedbacks = await this.feedbackGateway.findByCoach(coachId);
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
