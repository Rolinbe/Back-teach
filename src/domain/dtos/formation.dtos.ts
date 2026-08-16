// src/domain/dtos/formation.dtos.ts

import { FormationNiveau, Volet, FormationStatus } from "../../shared/constant";

// ============================================
// FORMATION DTOs
// ============================================
// src/domain/dtos/formation.dtos.ts

export interface ListUserFormationsQueryDTO {
  page?: number;
  limit?: number;
  search?: string;
  volet?: string;  // ✅ Changé de Volet à string pour les filtres
  niveau?: string; // ✅ Changé de FormationNiveau à string
  statut?: string; // ✅ Changé de FormationStatus à string
  sortBy?: "createdAt" | "titre" | "volet" | "niveau" | "statut" | "dureeEstimee"; // ✅ Ajout des champs
  sortOrder?: "asc" | "desc";
}

export interface ListUserFormationsResponseDTO {
  formations: {
    id: string;
    titre: string;
    titreMg: string | null;
    description: string;
    descriptionMg: string | null;
    objectifs: string[];
    volet: string;      // ✅ string au lieu de Volet
    niveau: string;     // ✅ string au lieu de FormationNiveau
    statut: string;     // ✅ string au lieu de FormationStatus
    dureeEstimee: number;
    imageUrl: string | null;
    previewUrl: string | null;
    totalInscrits: number;
    noteMoyenne: number | null;
    nombreModules: number;
    createdAt: Date;
    updatedAt: Date;
  }[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type CreateFormationInputDTO = {
  titre: string;
  titreMg?: string | null;
  description: string;
  descriptionMg?: string | null;
  objectifs: string[];
  volet: Volet;
  niveau: FormationNiveau;
  dureeEstimee: number;
  imageUrl: string | null;
  previewUrl: string | null;
  createurId: string;
};

export type CreateFormationOutputDTO = {
  id: string;
  titre: string;
  titreMg: string | null;
  description: string;
  descriptionMg: string | null;
  objectifs: string[];
  volet: Volet;
  niveau: FormationNiveau;
  imageUrl: string | null;
  previewUrl: string | null;
  statut: FormationStatus;
  dureeEstimee: number;
  nombreModules: number;
  createdAt: Date;
};

export interface UpdateFormationDTO {
  formationId: string;
  titre?: string;
  titreMg?: string | null;
  description?: string;
  descriptionMg?: string | null;
  objectifs?: string[];
  volet?: Volet;
  niveau?: FormationNiveau;
  dureeEstimee?: number;
  imageUrl?: string | null;
  previewUrl?: string | null;
  statut?: FormationStatus;
}

// ============================================
// VALIDATION & STATUT DTOs
// ============================================

/**
 * DTO pour soumettre une formation à la validation
 */
export interface SubmitFormationDTO {
  formationId: string;
  createurId: string;
}

/**
 * DTO pour valider et publier une formation
 */
export interface PublishFormationDTO {
  formationId: string;
  validateurId: string;
  commentaire?: string;
}

/**
 * DTO pour demander des rectifications
 */
export interface RequestRectificationDTO {
  formationId: string;
  validateurId: string;
  raison: string;
  commentaire?: string;
}

/**
 * DTO pour rejeter une formation
 */
export interface RejectFormationDTO {
  formationId: string;
  validateurId: string;
  raison: string;
  commentaire?: string;
}

/**
 * DTO pour archiver une formation
 */
export interface ArchiveFormationDTO {
  formationId: string;
  raison: string;
  validateurId?: string;
}

/**
 * DTO pour mettre en maintenance
 */
export interface MaintenanceFormationDTO {
  formationId: string;
  validateurId: string;
  raison?: string;
}

/**
 * DTO pour restaurer une formation archivée
 */
export interface RestoreFormationDTO {
  formationId: string;
  validateurId: string;
}

/**
 * DTO pour la réponse de changement de statut
 */
export interface FormationStatusResponseDTO {
  id: string;
  titre: string;
  statut: FormationStatus;
  ancienStatut: FormationStatus;
  message: string;
  validateurId?: string | null;
  dateValidation?: Date | null;
  raison?: string | null;
  updatedAt: Date;
}

// ============================================
// DTOs pour les transitions d'état
// ============================================

export interface FormationTransitionDTO {
  formationId: string;
  userId: string;
  userRole: string;
  raison?: string;
}

// ============================================
// DTOs pour les détails de formation (version étendue)
// ============================================

export interface FormationDetailOutputDTO {
  id: string;
  titre: string;
  titreMg: string | null;
  description: string;
  descriptionMg: string | null;
  objectifs: string[];
  volet: Volet;
  niveau: FormationNiveau;
  statut: FormationStatus;
  dureeEstimee: number;
  imageUrl: string | null;
  previewUrl: string | null;
  totalInscrits: number;
  noteMoyenne: number | null;
  nombreModules: number;
  createurId: string | null;
  validateurId: string | null;
  dateValidation: Date | null;
  rectificationReason: string | null;
  archiveReason: string | null;
  rejectionReason: string | null;
  publishedAt: Date | null;
  submittedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  modules?: ModuleSummaryDTO[];
}

export interface ModuleSummaryDTO {
  id: string;
  titre: string;
  titreMg: string | null;
  ordre: number;
  duree: number;
  nombreCours: number;
  estGratuit: boolean;
}

// ============================================
// DTOs pour les requêtes de liste
// ============================================

export interface ListFormationsQueryDTO {
  page?: number;
  limit?: number;
  search?: string;
  volet?: Volet;
  niveau?: FormationNiveau;
  statut?: FormationStatus;
  sortBy?: "createdAt" | "noteMoyenne" | "totalInscrits" | "dureeEstimee" | "titre";
  sortOrder?: "asc" | "desc";
}

export interface FormationStatsDTO {
  total: number;
  byStatus: Record<FormationStatus, number>;
  byVolet: Record<Volet, number>;
  byNiveau: Record<FormationNiveau, number>;
  averageRating: number;
  totalEnrollments: number;
  completionRate: number;
}