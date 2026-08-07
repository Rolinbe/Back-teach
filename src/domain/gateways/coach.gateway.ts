// src/domain/gateways/coach.gateway.ts

export interface CoachApprenantSummary {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  volet: string | null;
  photoUrl: string | null;
  statut: string;
  niveauGlobal: number;
  noteMoyenne: number | null;
  derniereConnexion: Date | null;
  dateDerniereActivite: Date | null;
  nbFormations: number;
  progressionMoyenne: number;
  nbConsignes: number;
  nbFeedbacks: number;
}

export interface ProgressionFormation {
  formationId: string;
  formationTitre: string;
  pourcentage: number;
  niveau: string;
  validationMentor: boolean;
  dateDerniereActivite: Date | null;
  tempsTotalPasse: number;
}

export interface ApprenantConsigne {
  id: string;
  titre: string;
  description: string | null;
  date: Date;
  type: string;
}

export interface ApprenantFeedback {
  id: string;
  contenu: string;
  formationId: string | null;
  formationTitre: string | null;
  createdAt: Date;
}

export interface CoachApprenantDetail {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  volet: string | null;
  photoUrl: string | null;
  bio: string | null;
  statut: string;
  niveauGlobal: number;
  noteMoyenne: number | null;
  derniereConnexion: Date | null;
  progressions: ProgressionFormation[];
  consignes: ApprenantConsigne[];
  feedbacks: ApprenantFeedback[];
}

export interface CoachGateway {
  listApprenants(coachId: string): Promise<CoachApprenantSummary[]>;
  getApprenant(coachId: string, apprenantId: string): Promise<CoachApprenantDetail | null>;
  isCoachOf(coachId: string, apprenantId: string): Promise<boolean>;
}
