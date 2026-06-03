// src/domain/dtos/module.dtos.ts

export type CreateModuleInputDTO = {
  formationId: string;
  titre: string;
  description?: string | null;
  ordre: number;
  duree: number;
  image?: string | null;
  prerequisIds?: string[];
  estGratuit?: boolean;
  createurId: string;
};

export type CreateModuleOutputDTO = {
  id: string;
  formationId: string;
  titre: string;
  description: string | null;
  ordre: number;
  duree: number;
  image: string | null;
  prerequisIds: string[];
  estGratuit: boolean;
  nombreCours: number;
  createdAt: Date;
};

export interface UpdateModuleDTO {
  moduleId: string;
  titre?: string;
  description?: string | null;
  ordre?: number;
  duree?: number;
  prerequisIds?: string[];
  estGratuit?: boolean;
  image?: string | null;
}

// ============================================
// COURS DTOs
// ============================================

