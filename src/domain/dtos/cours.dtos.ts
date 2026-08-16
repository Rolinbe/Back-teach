// src/domain/dtos/cours.dtos.ts

import { FormationNiveau, TypeCours, Volet } from "../../shared/constant.js";

export type CreateCoursInputDTO = {
  moduleId: string;
  titre: string;
  titreMg?: string | null;
  description?: string | null;
  descriptionMg?: string | null;
  ordre: number;
  dureeMinutes: number;
  typeCours: TypeCours;
  resume?: string | null;
  resumeMg?: string | null;
  estGratuit?: boolean;
  createurId: string;
};

export interface ListCoursFilters {
  page?: number;
  limit?: number;
  moduleId?: string;
  typeCours?: string;
  search?: string;
  estGratuit?: boolean;
  estDebloque?: boolean;
}

export interface CoursDetailDTO {
  id: string;
  moduleId: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  ordre: number;
  dureeMinutes: number;
  typeCours: string;
  resume: string | null;
  resumeMg: string | null;
  estGratuit: boolean;
  estDebloque: boolean;
  vueCount: number;
  createdAt: Date;
  updatedAt: Date;
  support?: {
    id: string;
    titre: string;
    titreMg: string | null;
    type: string;
    urlFichier: string;
    dureeSecondes: number | null;
  } | null;
}

export interface CoursQueryFilters {
  page?: number;
  limit?: number;
  moduleId?: string;
  typeCours?: TypeCours;
  search?: string;
}

// ✅ DTO pour un support dans la liste des cours
export interface SupportInCoursDTO {
  id: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  type: string;
  urlFichier: string;
  mimeType: string | null;
  tailleMo: number | null;
  dureeSecondes: number | null;
  ordre: number;
  isStreamable: boolean;
  isOfflineAllowed: boolean;
  accessLevel: string;
  // Lecture vidéo/audio : position de reprise et complétion
  positionSecondes?: number | null;
  termine?: boolean | null;
}

// ✅ DTO pour les détails d'un cours (1:N)
export interface DetailCoursResult {
  id: string;
  moduleId: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  ordre: number;
  dureeMinutes: number;
  typeCours: string;
  resume: string | null;
  resumeMg: string | null;
  estGratuit: boolean;
  estDebloque: boolean;
  vueCount: number;
  createdAt: Date;
  updatedAt: Date;
  supports: SupportInCoursDTO[];  // ✅ Tableau de supports (1:N)
  lu?: boolean;
  module: {
    id: string;
    titre: string;
    titreMg: string | null;
    ordre: number;
    formationId: string;
    formation: {
      id: string;
      titre: string;
      volet: Volet;
      niveau: FormationNiveau;
    } | null;
  } | null;
  progression?: {
    estComplete: boolean;
    tempsPasse: number;
    derniereLecture: Date | null;
  };
}

// ✅ Options pour le use case
export interface DetailCoursOptions {
  includeSupports?: boolean;  // ✅ Changé: includeSupport → includeSupports
  includeModule?: boolean;
  includeFormation?: boolean;
  userId?: string;
}

// src/domain/dtos/cours.dtos.ts

export interface ListCoursResult {
  cours: Array<{
    id: string;
    moduleId: string;
    titre: string;
    titreMg: string | null;
    description: string | null;
    descriptionMg: string | null;
    ordre: number;
    dureeMinutes: number;
    typeCours: string;
    resume: string | null;
    resumeMg: string | null;
    estGratuit: boolean;
    estDebloque: boolean;
    vueCount: number;
    createdAt: Date;
    updatedAt: Date;
    supportId: string | null;
    supportType: string | null;
    // ✅ Optionnel : liste complète des supports
    supports?: Array<{
      id: string;
      titre: string;
      titreMg: string | null;
      type: string;
      urlFichier: string;
      dureeSecondes: number | null;
      accessLevel: string;
    }>;
  }>;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export type CreateCoursOutputDTO = {
  id: string;
  moduleId: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  ordre: number;
  dureeMinutes: number;
  typeCours: TypeCours;
  resume: string | null;
  resumeMg: string | null;
  estGratuit: boolean;
  estDebloque: boolean;
  vueCount: number;
  supportId: string | null;
  createdAt: Date;
};

export interface UpdateCoursResult {
  id: string;
  moduleId: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  ordre: number;
  dureeMinutes: number;
  typeCours: string;
  resume: string | null;
  resumeMg: string | null;
  estGratuit: boolean;
  estDebloque: boolean;
  vueCount: number;
  createdAt: Date;
  updatedAt: Date;
  supportId: string | null;
}

export interface UpdateCoursDTO {
  coursId: string;
  titre?: string;
  titreMg?: string | null;
  description?: string | null;
  descriptionMg?: string | null;
  ordre?: number;
  dureeMinutes?: number;
  typeCours?: TypeCours;
  resume?: string | null;
  resumeMg?: string | null;
  estGratuit?: boolean;
}

export interface DeleteCoursResult {
  success: boolean;
  id: string;
  message: string;
}