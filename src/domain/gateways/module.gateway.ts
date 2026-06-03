// src/domain/gateways/module_gateway.ts


import { PaginatedResult } from "../../shared/constant";
import { Module } from "../entities/Module";

export interface ModuleQueryFilters {
  page?: number;
  limit?: number;
  formationId?: string;
  search?: string;
  ordre?: number;
}
// ─────────────────────────────
// MODULE GATEWAY
// ─────────────────────────────
export interface ModuleGateway {
  findAll(filters: ModuleQueryFilters): Promise<PaginatedResult<Module>>;
  findById(id: string): Promise<Module | null>;
  findByFormationId(formationId: string): Promise<Module[]>;
  findByIdAndFormation(id: string, formationId: string): Promise<Module | null>;
  save(module: Module): Promise<Module>;
  update(module: Module): Promise<Module>;
  delete(id: string): Promise<void>;
  updateNombreCours(moduleId: string, nombreCours: number): Promise<void>;
}