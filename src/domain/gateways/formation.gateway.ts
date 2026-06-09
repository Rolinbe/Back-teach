// src/domain/gateways/formation.gateway.ts

import type { Formation } from "../entities/Formation.js";
import {
  Volet,
  FormationStatus,
  FormationNiveau,
  PaginatedResult,
} from "../../shared/constant.js";

export interface FormationQueryFilters {
  page?: number;
  limit?: number;
  search?: string;
  volet?: Volet;
  statut?: FormationStatus;
  niveau?: FormationNiveau;
  sortBy?: "createdAt" | "noteMoyenne" | "totalInscrits" | "dureeEstimee" | "titre";
  sortOrder?: "asc" | "desc";
}

export interface FormationGateway {
  findAll(filters: FormationQueryFilters): Promise<PaginatedResult<Formation>>;
  findById(id: string): Promise<Formation | null>;
  findPublishedByVolet(
    volet: Volet,
    filters: FormationQueryFilters
  ): Promise<PaginatedResult<Formation>>;
  findByIdAndVolet(id: string, volet: Volet): Promise<Formation | null>;
  save(formation: Formation): Promise<Formation>;
  update(formation: Formation): Promise<Formation>;
  delete(id: string): Promise<void>;
  incrementerInscrits(formationId: string): Promise<void>;
  updateNombreModules(formationId: string, nombreModules: number): Promise<void>;
}