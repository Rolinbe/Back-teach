// src/domain/gateways/audit.gateway.ts
import { AuditLog } from "../entities/AuditLog.js";

export interface AuditLogFilters {
  userId?: string | undefined;
  action?: string | undefined;
  from?: Date | undefined;
  to?: Date | undefined;
}

export interface AuditLogGateway {
  save(log: AuditLog): Promise<AuditLog>;
  list(page?: number, limit?: number, filters?: AuditLogFilters): Promise<{
    logs: AuditLog[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
}
