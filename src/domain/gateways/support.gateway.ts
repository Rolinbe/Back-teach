// src/domain/gateways/support.gateway.ts

import { AccessLevel, PaginatedResult, SupportStatus, TypeSupport } from "../../shared/constant";
import { Support } from "../entities/Support";
/**
 * ─────────────────────────────────────────────
 * SUPPORT GATEWAY (DOMAIN CONTRACT)
 * ─────────────────────────────────────────────
 * Interface = contrat entre domain et infrastructure
 */

export interface SupportQueryFilters {
  page?: number;
  limit?: number;

  search?: string;

  type?: TypeSupport;
  status?: SupportStatus;   // ✅ IMPORTANT FIX
  accessLevel?: AccessLevel;

  sortBy?: "createdAt" ;
  sortOrder?: "asc" | "desc";
}
export interface SupportGateway {

  /**
   * CREATE
   */
  create(data: Support): Promise<Support>;

  /**
   * UPDATE
   */
  update(data: Support): Promise<Support>;

  /**
   * DELETE
   */
  delete(id: string): Promise<void>;

  /**
   * FIND BY ID
   */
  findById(id: string): Promise<Support | null>;

  /**
   * LIST BY MODULE
   */
  findByModuleId(moduleId: string): Promise<Support[]>;

  /**
   * LIST ALL (ADMIN)
   */
   findAll(filters: SupportQueryFilters): Promise<PaginatedResult<Support>>;
}