// src/domain/gateways/FormationGateway.ts

import type { Formation } from '../entities/Formation.js';
import  { Module }    from '../entities/Module.js';

import { Support }   from '../entities/Support.js';
import { Progression } from '../entities/Progression.js';
import {
  Volet, FormationStatus, FormationNiveau, PaginatedResult,
} from '../../shared/constant';

// ── Filtres catalogue abonné — RG-VO-002 ─────────────────────────────────────
export interface CatalogueFilters {
  volet:     Volet;            // OBLIGATOIRE : isolation par volet
  niveau?:   FormationNiveau;
  search?:   string;
  page?:     number;
  limit?:    number;
  sortBy?:   'createdAt' | 'noteMoyenne' | 'totalInscrits' | 'dureeEstimee';
  sortOrder?: 'asc' | 'desc';
}

export interface FormationGateway {
  // ── Catalogue abonné ──────────────────────────────────────────────────────
  /** RG-VO-002 : retourne UNIQUEMENT les formations du volet de l'abonné */
  findPublieesByVolet(filters: CatalogueFilters): Promise<PaginatedResult<Formation>>;
  findByIdAndVolet(id: string, volet: Volet): Promise<Formation | null>;
  findById(id: string): Promise<Formation | null>;
  findAll(filters: Partial<CatalogueFilters> & { statut?: FormationStatus }): Promise<PaginatedResult<Formation>>;

  // ── CRUD (Admin/Pedagogique) ──────────────────────────────────────────────
  save(formation: Formation): Promise<Formation>;
  update(formation: Formation): Promise<Formation>;
  delete(id: string): Promise<void>;

  // ── Inscription abonné ────────────────────────────────────────────────────
  incrementerInscrits(formationId: string): Promise<void>;
}

export interface ModuleGateway {
  findByFormationId(formationId: string): Promise<Module[]>;
  findById(id: string): Promise<Module | null>;
  findByIdAndFormation(id: string, formationId: string): Promise<Module | null>;
  countByFormation(formationId: string): Promise<number>;
  save(module: Module): Promise<Module>;
  update(module: Module): Promise<Module>;
  delete(id: string): Promise<void>;
  reordonner(formationId: string, ordre: { moduleId: string; nouvelOrdre: number }[]): Promise<void>;
}

export interface SupportGateway {
  findByModuleId(moduleId: string): Promise<Support[]>;
  findById(id: string): Promise<Support | null>;
  save(support: Support): Promise<Support>;
  update(support: Support): Promise<Support>;
  delete(id: string): Promise<void>;
}

export interface ProgressionGateway {
  findByUserAndFormation(userId: string, formationId: string): Promise<Progression | null>;
  findAllByUser(userId: string): Promise<Progression[]>;
  save(progression: Progression): Promise<Progression>;
  update(progression: Progression): Promise<Progression>;
}