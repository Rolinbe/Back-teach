// src/domain/gateways/feedback.gateway.ts

export interface FeedbackInput {
  coachId: string;
  apprenantId: string;
  formationId: string | null;
  contenu: string;
}

export interface FeedbackPublic {
  id: string;
  coachId: string;
  coachNom: string;
  apprenantId: string;
  apprenantNom: string;
  formationId: string | null;
  formationTitre: string | null;
  contenu: string;
  createdAt: Date;
}

export interface FeedbackGateway {
  create(feedback: FeedbackInput): Promise<FeedbackPublic>;
  findByCoach(coachId: string): Promise<FeedbackPublic[]>;
  findByApprenant(coachId: string, apprenantId: string): Promise<FeedbackPublic[]>;
  findAllForApprenant(apprenantId: string): Promise<FeedbackPublic[]>;
}
