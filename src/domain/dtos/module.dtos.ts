// src/domain/dtos/module.dtos.ts

export interface CreateModuleDTO {
  formationId: string;
  titre: string;
  description?: string | null;
  ordre: number;
  duree: number;
  prerequisIds?: string[];
  estGratuit?: boolean;
  image?: string | null;
  tuto?: string | null;
}

export interface UpdateModuleDTO {

    moduleId: string;

    titre?: string;

    description?: string | null;

    ordre?: number;

    duree?: number;

    prerequisIds?: string[];

    estGratuit?: boolean;

    image?: string | null;

    tuto?: string | null;
}