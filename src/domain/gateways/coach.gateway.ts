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
  progressionId: string;
  userId: string;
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

export interface QuizResult {
  id: string;
  quizId: string;
  quizTitre: string;
  formationId: string | null;
  formationTitre: string | null;
  score: number;
  maxScore: number;
  pourcentage: number;
  reussi: boolean;
  nbTentative: number;
  date: Date;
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
  quizs: QuizResult[];
}

export interface CoachStats {
  totalApprenants: number;
  progressionMoyenne: number;
  tauxReussiteQuiz: number;
  validationsEnAttente: number;
  consignesEnvoyees: number;
  feedbacksEnvoyes: number;
  prochainsRdvs: Array<{
    id: string;
    dateRdv: Date;
    dureeMinute: number;
    statut: string;
    abonneNom: string;
    mentorNom: string;
  }>;
}

export interface CoachGateway {
  listApprenants(coachId: string): Promise<CoachApprenantSummary[]>;
  searchApprenants(query: string): Promise<CoachApprenantSummary[]>;
  getApprenant(coachId: string, apprenantId: string): Promise<CoachApprenantDetail | null>;
  isCoachOf(coachId: string, apprenantId: string): Promise<boolean>;
  validateProgression(
    coachId: string,
    progressionId: string,
    valide: boolean,
    niveau?: string
  ): Promise<ProgressionFormation | null>;
  getStats(coachId: string): Promise<CoachStats>;
}
