// src/domain/services/module_etat.ts
// Machine d'état d'un module d'apprentissage (Lot A — conformité CDC Apprenant)
// Cycles : EN_COURS → BLOQUE (échec quiz) → EN_COURS (reprise) → EN_ATTENTE_VALIDATION
//         → TERMINE ; ou EN_COURS → TERMINE (quiz réussi sans validation humaine)

import type { NiveauProgression } from "../../shared/constant.js";

export type ModuleEtat =
  | "EN_COURS"
  | "BLOQUE"
  | "EN_ATTENTE_VALIDATION"
  | "TERMINE";

export interface ModuleEtatContext {
  moduleId: string;
  titre: string;
  validationHumaine: boolean;
  aQuiz: boolean;
  nbCoursTotal: number;
  nbCoursLus: number;
  quizReussi: boolean;
  quizTente: boolean;
  nbEchecs: number;
  validationMentor: boolean;
}

export interface ModuleEtatInfo {
  moduleId: string;
  titre: string;
  etat: ModuleEtat;
  aQuiz: boolean;
  quizReussi: boolean;
  quizTente: boolean;
  nbEchecs: number;
  nbCoursTotal: number;
  nbCoursLus: number;
  validationHumaine: boolean;
  validationMentor: boolean;
}

export interface ProgressionEtats {
  pourcentage: number;
  niveau: NiveauProgression;
  modules: ModuleEtatInfo[];
}

export function determinerEtatModule(ctx: ModuleEtatContext): ModuleEtat {
  if (ctx.validationHumaine) {
    if (ctx.quizReussi) {
      return ctx.validationMentor ? "TERMINE" : "EN_ATTENTE_VALIDATION";
    }
    if (ctx.quizTente) return "BLOQUE";
    return "EN_COURS";
  }
  if (ctx.aQuiz) {
    if (ctx.quizReussi) return "TERMINE";
    if (ctx.quizTente) return "BLOQUE";
    return "EN_COURS";
  }
  return ctx.nbCoursTotal > 0 && ctx.nbCoursLus >= ctx.nbCoursTotal
    ? "TERMINE"
    : "EN_COURS";
}

export function pourcentageModule(ctx: ModuleEtatContext): number {
  if (ctx.aQuiz) {
    if (ctx.quizReussi) return 100;
    const fraction =
      ctx.nbCoursTotal > 0 ? ctx.nbCoursLus / ctx.nbCoursTotal : 0;
    return Math.round(fraction * 100);
  }
  const fraction =
    ctx.nbCoursTotal > 0 ? ctx.nbCoursLus / ctx.nbCoursTotal : 0;
  return Math.round(fraction * 100);
}
