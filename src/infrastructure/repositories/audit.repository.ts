// src/infrastructure/repositories/audit.repository.ts

import type { PrismaClient } from "@prisma/client";

import { AuditLog } from "../../domain/entities/AuditLog.js";
import type { AuditLogGateway, AuditLogFilters } from "../../domain/gateways/audit.gateway.js";
import { withRetry } from "./prisma.util.js";

export class AuditLogRepositoryPrisma implements AuditLogGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new AuditLogRepositoryPrisma(prisma);
  }

  private toDomain(raw: any): AuditLog {
    return AuditLog.reconstitute({
      id: raw.id,
      userId: raw.userId,
      action: raw.action,
      cible: raw.cible,
      ip: raw.ip,
      details: (raw.details ?? null) as Record<string, any> | null,
      createdAt: raw.createdAt,
    });
  }

  public async save(log: AuditLog): Promise<AuditLog> {
    return withRetry(async () => {
      const created = await this.prisma.auditLog.create({
        data: {
          id: log.id,
          userId: log.userId,
          action: log.action,
          cible: log.cible ?? null,
          ip: log.ip ?? null,
          details: (log.details ?? {}) as any,
        },
      });
      return this.toDomain(created);
    });
  }

  public async list(page = 1, limit = 20, filters?: AuditLogFilters): Promise<{
    logs: AuditLog[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return withRetry(async () => {
      const where: any = {};
      if (filters?.userId) {
        where.userId = filters.userId;
      }
      if (filters?.action) {
        where.action = filters.action.toUpperCase();
      }
      if (filters?.from || filters?.to) {
        where.createdAt = {};
        if (filters.from) {
          where.createdAt.gte = filters.from;
        }
        if (filters.to) {
          where.createdAt.lte = filters.to;
        }
      }

      const total = await this.prisma.auditLog.count({ where });
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const raw = await this.prisma.auditLog.findMany({
        where,
        include: {
          user: { select: { id: true, prenom: true, nom: true, email: true } },
        },
        orderBy: { createdAt: "desc" as const },
        skip: (page - 1) * limit,
        take: limit,
      });
      return {
        logs: raw.map((l) => this.toDomain(l)),
        total,
        page,
        limit,
        totalPages,
      };
    });
  }
}
