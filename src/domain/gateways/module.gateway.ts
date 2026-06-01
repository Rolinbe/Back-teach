// src/domain/gateways/module_gateway.ts


import { PaginatedResult } from "../../shared/constant";
import { Module } from "../entities/Module";

export interface ModuleQueryFilters {

  page?: number;
  limit?: number;

  search?: string;

 
}
export interface ModuleGateway {

  
  findAll(filter:ModuleQueryFilters): Promise<PaginatedResult<Module>>;

  create(
    module: Module
  ): Promise<Module>;

  update(
    module: Module
  ): Promise<Module>;

  delete(
    id: string
  ): Promise<void>;

  findById(
    id: string
  ): Promise<Module | null>;

findByFormationId(
  formationId: string,
  filters?: ModuleQueryFilters
): Promise<Module[]>;

  existsOrdre(
    formationId: string,
    ordre: number
  ): Promise<boolean>;

  existsById(
  id: string
): Promise<boolean>;
}


