// src/domain/dtos/support.dto.ts

import {
  AccessLevel,
  SupportStatus,
  TypeSupport,
} from "../../shared/constant";

/**
 * ─────────────────────────────────────────────
 * CREATE SUPPORT DTO
 * ─────────────────────────────────────────────
 */
export type CreateSupportInputDTO = {
  coursId: string;
  titre: string;
  titreMg?: string | null;
  description?: string | null;
  descriptionMg?: string | null;
  type: string;
  urlFichier: string;
  mimeType?: string | null;
  tailleMo?: number | null;
  dureeSecondes?: number | null;
  ordre: number;
  accessLevel?: string;
  createurId: string;
};

export type CreateSupportOutputDTO = {
  id: string;
  coursId: string;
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
  status: string;
  version: number;
  createdAt: Date;
};

/**
 * ─────────────────────────────────────────────
 * UPDATE SUPPORT DTO
 * ─────────────────────────────────────────────
 */
export interface UpdateSupportDTO {
  supportId: string;
  titre?: string;
  titreMg?: string | null;
  description?: string | null;
  descriptionMg?: string | null;
  ordre?: number;
  accessLevel?: string;
  status?: string;
  urlFichier?: string;  // ✅ AJOUTÉ
  // Note: 'type' n'est pas inclus car il ne peut pas être modifié après création
}

/**
 * ─────────────────────────────────────────────
 * DETAIL SUPPORT RESULT
 * ─────────────────────────────────────────────
 */
export interface DetailSupportResult {
  id: string;
  coursId: string;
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
  status: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  cours?: {
    id: string;
    titre: string;
    titreMg: string | null;
    typeCours: string;
    ordre: number;
    dureeMinutes: number;
    moduleId: string;
    module?: {
      id: string;
      titre: string;
      titreMg: string | null;
      ordre: number;
      formationId: string;
      formation?: {
        id: string;
        titre: string;
        volet: string;
      };
    };
  };
}

/**
 * ─────────────────────────────────────────────
 * UPDATE SUPPORT RESULT
 * ─────────────────────────────────────────────
 */
export interface UpdateSupportResult {
  id: string;
  coursId: string;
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
  status: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * ─────────────────────────────────────────────
 * LIST SUPPORT FILTERS
 * ─────────────────────────────────────────────
 */
export interface ListSupportFilters {
  coursId?: string;
  type?: string;
  status?: string;
  page?: number;
  limit?: number;
}