// src/infrastructure/repositories/support.repository.ts

import {
  SupportGateway,
  SupportQueryFilters
} from "../../domain/gateways/support.gateway.js";
import { Support } from "../../domain/entities/Support.js";
import { PaginatedResult } from "../../shared/constant.js";
import {
  PrismaClient,
  Prisma,
  AccessLevel,
  SupportStatus,
  TypeSupport
} from "@prisma/client";
import { withRetry, withRetrySilent, withRetryDefault } from "./prisma.util.js";

export class SupportRepositoryPrisma implements SupportGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new SupportRepositoryPrisma(prisma);
  }

  private toPersistence(support: Support) {
    return {
      id: support.id,
      coursId: support.coursId,
      titre: support.titre,
      titreMg: support.titreMg,
      description: support.description,
      descriptionMg: support.descriptionMg,
      type: support.type as any,
      urlFichier: support.urlFichier,
      mimeType: support.mimeType,
      tailleMo: support.tailleMo,
      dureeSecondes: support.dureeSecondes,
      ordre: support.ordre,
      isStreamable: support.isStreamable,
      isOfflineAllowed: support.isOfflineAllowed,
      accessLevel: support.accessLevel as any,
      status: support.status as any,
      version: support.version,
      createdAt: support.createdAt,
      updatedAt: support.updatedAt,
    };
  }

  private toDomain(raw: any): Support {
    return Support.reconstitute({
      id: raw.id,
      coursId: raw.coursId,
      titre: raw.titre,
      titreMg: raw.titreMg ?? null,
      description: raw.description ?? null,
      descriptionMg: raw.descriptionMg ?? null,
      type: raw.type,
      urlFichier: raw.urlFichier,
      mimeType: raw.mimeType ?? null,
      tailleMo: raw.tailleMo ?? null,
      dureeSecondes: raw.dureeSecondes ?? null,
      ordre: raw.ordre,
      isStreamable: raw.isStreamable,
      isOfflineAllowed: raw.isOfflineAllowed,
      accessLevel: raw.accessLevel,
      status: raw.status,
      version: raw.version,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  // ─────────────────────────────────────────
  // MÉTHODES AVEC RETRY
  // ─────────────────────────────────────────

  public async save(support: Support): Promise<Support> {
    return withRetry(async () => {
      const created = await this.prisma.support.create({
        data: this.toPersistence(support),
      });
      return this.toDomain(created);
    }, 3, `save:${support.titre.substring(0, 20)}`);
  }

  public async findById(id: string): Promise<Support | null> {
    return withRetrySilent(async () => {
      const support = await this.prisma.support.findUnique({
        where: { id }
      });
      return support ? this.toDomain(support) : null;
    }, 3, `findById:${id}`);
  }

  public async findByCoursId(coursId: string): Promise<Support | null> {
    return withRetrySilent(async () => {
      const support = await this.prisma.support.findFirst({
        where: { coursId },
        orderBy: { ordre: "asc" },
      });
      return support ? this.toDomain(support) : null;
    }, 3, `findByCoursId:${coursId}`);
  }

  public async findFirstByCoursId(coursId: string): Promise<Support | null> {
    return withRetrySilent(async () => {
      const support = await this.prisma.support.findFirst({
        where: { coursId },
        orderBy: { ordre: "asc" },
      });
      return support ? this.toDomain(support) : null;
    }, 3, `findFirstByCoursId:${coursId}`);
  }

  public async update(support: Support): Promise<Support> {
    return withRetry(async () => {
      const updated = await this.prisma.support.update({
        where: { id: support.id },
        data: {
          titre: support.titre,
          titreMg: support.titreMg,
          description: support.description,
          descriptionMg: support.descriptionMg,
          ordre: support.ordre,
          accessLevel: support.accessLevel as any,
          status: support.status as any,
          updatedAt: new Date(),
          urlFichier: support.urlFichier
        },
      });
      return this.toDomain(updated);
    }, 3, `update:${support.id}`);
  }

  public async delete(id: string): Promise<void> {
    return withRetry(async () => {
      await this.prisma.support.delete({ where: { id } });
    }, 3, `delete:${id}`);
  }

  public async findAll(filters: SupportQueryFilters = {}): Promise<PaginatedResult<Support>> {
    return withRetry(async () => {
      const {
        coursId,
        type,
        status,
        search,
        formationId,
        includeContext,
        sortBy = "ordre",
        sortOrder = "asc",
        page = 1,
        limit = 20,
      } = filters;
      const skip = (page - 1) * limit;
      const where: Prisma.SupportWhereInput = {
        ...(coursId && { coursId }),
        ...(type && { type: type as any }),
        ...(status && { status: status as any }),
        ...(search && { titre: { contains: search, mode: "insensitive" as const } }),
        ...(formationId && { cours: { module: { formationId } } }),
      };
      const orderBy: Prisma.SupportOrderByWithRelationInput = { [sortBy]: sortOrder };

      const [data, total] = await Promise.all([
        this.prisma.support.findMany({
          where,
          skip,
          take: limit,
          orderBy,
          ...(includeContext && {
            include: {
              cours: {
                include: {
                  module: {
                    include: { formation: true },
                  },
                },
              },
            },
          }),
        }),
        this.prisma.support.count({ where }),
      ]);

      const items = data.map((s: any) => {
        const domain = this.toDomain(s);
        if (!includeContext || !s.cours) return domain;
        const cours = s.cours;
        const module = cours.module;
        const formation = module?.formation;
        return Object.assign(domain, {
          contexte: {
            cours: cours ? { id: cours.id, titre: cours.titre, titreMg: cours.titreMg ?? null } : null,
            module: module ? { id: module.id, titre: module.titre, titreMg: module.titreMg ?? null, formationId: module.formationId } : null,
            formation: formation ? { id: formation.id, titre: formation.titre } : null,
          },
        });
      });

      return {
        data: items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      };
    }, 3, 'findAll');
  }

  public async findManyByCoursId(coursId: string): Promise<Support[]> {
  return withRetryDefault(
    async () => {
      const supports = await this.prisma.support.findMany({
        where: { coursId },
        orderBy: { ordre: "asc" },
      });
      return supports.map(s => this.toDomain(s));
    },
    [],
    3,
    `findManyByCoursId:${coursId}`
  );
}
}