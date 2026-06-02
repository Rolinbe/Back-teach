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
 * utilisé par UseCase (input)
 */
export interface CreateSupportDTO {
  moduleId: string;

  titre: string;
  description?: string | null;

  type: TypeSupport;

  urlFichier: string;
  mimeType?: string | null;

  tailleMo?: number | null;
  dureeSecondes?: number | null;

  ordre: number;

  accessLevel?: AccessLevel;
}

/**
 * ─────────────────────────────────────────────
 * UPDATE SUPPORT DTO
 * ─────────────────────────────────────────────
 */
export interface UpdateSupportDTO {
  supportId: string;

  titre?: string;
  description?: string | null;

  type?: TypeSupport;

  urlFichier?: string;
  mimeType?: string | null;

  tailleMo?: number | null;
  dureeSecondes?: number | null;

  ordre?: number;

  accessLevel?: AccessLevel;

  status?: SupportStatus;
}
/**
 * ─────────────────────────────────────────────
 * SUPPORT RESPONSE DTO
 * ─────────────────────────────────────────────
 */
export interface SupportResponseDTO {
  id: string;
  moduleId: string;

  titre: string;
  description: string | null;

  type: TypeSupport;

  urlFichier: string;

  ordre: number;

  dureeSecondes: number | null;

  accessLevel: AccessLevel;

  status: SupportStatus;

  isStreamable: boolean;
  isOfflineAllowed: boolean;

  createdAt: Date;
}