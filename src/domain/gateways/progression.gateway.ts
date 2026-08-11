// src/domain/gateways/progression.gateway.ts

import type { ProgressionEtats } from "../services/module_etat.js";

export interface ProgressionSynthRaw {
  progressions: Array<{
    id: string;
    userId: string;
    formationId: string;
    pourcentage: number;
    niveau: string;
    validationMentor: boolean;
    dateDebut: Date;
    dateFin: Date | null;
    dateDerniereActivite: Date;
    dateValidationMentor: Date | null;
    tempsTotalPasse: number;
    coursProgressions: Record<string, { lu?: boolean; luAt?: string }>;
    supportsProgressions: Record<string, unknown>;
    formation: {
      id: string;
      titre: string;
      volet: string;
      dureeEstimee: number;
      nombreModules: number;
    };
  }>;
  quizAttempts: Array<{
    id: string;
    quizId: string;
    score: number;
    maxScore: number;
    pourcentage: number;
    reussi: boolean;
    date: Date;
    quiz: {
      id: string;
      titre: string;
      module: { id: string; formation: { id: string; titre: string } };
    };
  }>;
  certificats: Array<{
    id: string;
    formationId: string;
    dateEmission: Date;
    formation: { id: string; titre: string };
  }>;
  enrollments: Array<{
    id: string;
    formationId: string;
    enrolledAt: Date;
    formation: { id: string; titre: string };
  }>;
  cours: Array<{
    id: string;
    titre: string;
    module: { id: string; titre: string; formationId: string };
  }>;
}

export interface ProgressionGateway {
  getSyntheseData(userId: string): Promise<ProgressionSynthRaw>;
  recalculerProgressionEtats(
    userId: string,
    formationId: string
  ): Promise<ProgressionEtats>;
  getModuleEtats(
    userId: string,
    formationId: string
  ): Promise<ProgressionEtats>;
  getModuleEtat(
    userId: string,
    moduleId: string
  ): Promise<ProgressionEtats["modules"][number] | null>;
}
