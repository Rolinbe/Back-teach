import { PaginatedResult } from "../../shared/constant.js";
import type { Cours } from "../entities/Cours.js";
import { CoursQueryFilters } from "../dtos/cours.dtos.js";

// src/domain/dtos/cours.dtos.ts (ajouts)

export interface SupportInCoursDTO {
  id: string;
  titre: string;
  description: string | null;
  type: string;
  urlFichier: string;
  mimeType: string | null;
  tailleMo: number | null;
  dureeSecondes: number | null;
  ordre: number;
  isStreamable: boolean;
  isOfflineAllowed: boolean;
  accessLevel: string;
}

export interface DetailCoursResult {
  id: string;
  moduleId: string;
  titre: string;
  description: string | null;
  ordre: number;
  dureeMinutes: number;
  typeCours: string;
  resume: string | null;
  estGratuit: boolean;
  estDebloque: boolean;
  vueCount: number;
  createdAt: Date;
  updatedAt: Date;
  supports: SupportInCoursDTO[];  // ← Tableau de supports (1:N)
  module: {
    id: string;
    titre: string;
    ordre: number;
    formationId: string;
    formation: {
      id: string;
      titre: string;
      volet: string;
      niveau: string;
    } | null;
  } | null;
  progression?: {
    estComplete: boolean;
    tempsPasse: number;
    derniereLecture: Date | null;
  };
}


export interface CoursGateway {
  findAll(filters: CoursQueryFilters): Promise<PaginatedResult<Cours>>;
  findById(id: string): Promise<Cours | null>;
  findByModuleId(moduleId: string): Promise<Cours[]>;
  findByIdWithSupports(id: string): Promise<Cours | null>;
  findByIdAndModule(id: string, moduleId: string): Promise<Cours | null>;
  findFirstCoursByModule(moduleId: string): Promise<Cours | null>;
  findPreviousCours(moduleId: string, currentOrdre: number): Promise<Cours | null>;
  save(cours: Cours): Promise<Cours>;
  update(cours: Cours): Promise<Cours>;
  delete(id: string): Promise<void>;
  incrementerVue(coursId: string): Promise<void>;
  updateDebloque(coursId: string, estDebloque: boolean): Promise<void>;
  estCoursLu(coursId: string, userId: string): Promise<boolean>;
  marquerCoursLu(coursId: string, userId: string): Promise<{ lu: boolean; pourcentage: number }>;
  getSupportsProgressions(
    coursId: string,
    userId: string,
  ): Promise<Record<string, { positionSecondes: number; termine: boolean }>>;
  sauvegarderSupportProgression(
    coursId: string,
    supportId: string,
    userId: string,
    position: { positionSecondes: number; termine: boolean },
  ): Promise<{ supportId: string; positionSecondes: number; termine: boolean }>;
}