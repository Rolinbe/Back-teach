import { FormationNiveau, TypeCours, Volet } from "../../shared/constant";

export type CreateCoursInputDTO = {
  moduleId: string;
  titre: string;
  description?: string | null;
  ordre: number;
  dureeMinutes: number;
  typeCours: TypeCours;
  resume?: string | null;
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

// src/domain/dtos/cours.dtos.ts

export interface CoursDetailDTO {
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
  support?: {  // ← Support uniquement dans le DTO
    id: string;
    titre: string;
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


// src/domain/dtos/cours.dtos.ts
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
  support: {
    id: string;
    titre: string;
    description: string | null;
    type: string;
    urlFichier: string;
    mimeType: string | null;
    tailleMo: number | null;
    dureeSecondes: number | null;
    isStreamable: boolean;
    isOfflineAllowed: boolean;
    accessLevel: string;
  } | null;
  module: {
    id: string;
    titre: string;
    ordre: number;
    formationId: string;
    formation: {
      id: string;
      titre: string;
      volet: Volet;           // ← Type Volet (enum)
      niveau: FormationNiveau; // ← Type FormationNiveau (enum)
    } | null;  // ← La formation peut être null
  } | null;
  progression?: {
    estComplete: boolean;
    tempsPasse: number;
    derniereLecture: Date | null;
  };
}

export interface DetailCoursOptions {
  includeSupport?: boolean;
  includeModule?: boolean;
  includeFormation?: boolean;
  userId?: string; // Pour récupérer la progression de l'utilisateur
}
export interface ListCoursResult {
  cours: Array<{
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
    supportId: string | null;
    supportType: string | null;
    createdAt: Date;
    updatedAt: Date;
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
  description: string | null;
  ordre: number;
  dureeMinutes: number;
  typeCours: TypeCours;
  resume: string | null;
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
  supportId: string | null;
}

export interface UpdateCoursDTO {
  coursId: string;
  titre?: string;
  description?: string | null;
  ordre?: number;
  dureeMinutes?: number;
  typeCours?: TypeCours;
  resume?: string | null;
  estGratuit?: boolean;
}
export interface DeleteCoursResult {
  success: boolean;
  id: string;
  message: string;
}

// ============================================
// SUPPORT DTOs
// ============================================



