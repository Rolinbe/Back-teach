// src/domain/gateways/support.gateway.ts

import { TypeSupport, SupportStatus, AccessLevel, PaginatedResult } from "../../shared/constant.js";
import type { Support } from "../entities/Support.js";

export interface SupportQueryFilters {
  page?: number;
  limit?: number;
  search?: string;        // ← AJOUTER CETTE PROPRIÉTÉ
  type?: TypeSupport;
  status?: SupportStatus;
  accessLevel?: AccessLevel;
  coursId?: string;
  formationId?: string;
  includeContext?: boolean;
  sortBy?: "createdAt" | "updatedAt" | "ordre" | "titre" | "type";
  sortOrder?: "asc" | "desc";
}

export interface SupportGateway {
  findAll(filters: SupportQueryFilters): Promise<PaginatedResult<Support>>;
  findById(id: string): Promise<Support | null>;
  findByCoursId(coursId: string): Promise<Support | null>;
  save(support: Support): Promise<Support>;
  update(support: Support): Promise<Support>;
  delete(id: string): Promise<void>;
  findFirstByCoursId(coursId: string): Promise<Support | null>; 
}