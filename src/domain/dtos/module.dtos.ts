// src/domain/dtos/module.dtos.ts

export type CreateModuleInputDTO = {
  formationId: string;
  titre: string;
  titreMg?: string | null;
  description?: string | null;
  descriptionMg?: string | null;
  ordre: number;
  duree: number;
  image?: string | null;
  prerequisIds?: string[];
  estGratuit?: boolean;
  validationHumaine?: boolean;
  createurId: string;
};

export type CreateModuleOutputDTO = {
  id: string;
  formationId: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  ordre: number;
  duree: number;
  image: string | null;
  prerequisIds: string[];
  estGratuit: boolean;
  validationHumaine: boolean;
  nombreCours: number;
  createdAt: Date;
};

export interface UpdateModuleDTO {
  moduleId: string;
  titre?: string;
  titreMg?: string | null;
  description?: string | null;
  descriptionMg?: string | null;
  ordre?: number;
  duree?: number;
  prerequisIds?: string[];
  estGratuit?: boolean;
  validationHumaine?: boolean;
  image?: string | null;
}

// ============================================
// COURS DTOs
// ============================================

