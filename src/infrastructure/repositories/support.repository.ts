// infrastructure/repositories/support.repository.ts

import {
  SupportGateway,
  SupportQueryFilters
} from "../../domain/gateways/support.gateway";

import { Support } from "../../domain/entities/Support";

import {
  PaginatedResult,
  SUPPORTSTATUS
} from "../../shared/constant";

import {
  PrismaClient,
  Prisma,
  AccessLevel,
  SupportStatus,
  TypeSupport
} from "@prisma/client";

export class SupportRepositoryPrisma implements SupportGateway {

  private constructor(
    private readonly prisma: PrismaClient
  ) {}

  public static create(prisma: PrismaClient) {
    return new SupportRepositoryPrisma(prisma);
  }

  // ─────────────────────────────
  // MAPPING DOMAIN → PRISMA
  // ─────────────────────────────
  private toPersistence(support: Support) {
    return {
      id: support.id,
      moduleId: support.moduleId,
      titre: support.titre,
      description: support.description,
      type: support.type as TypeSupport,
      status: support.status as SupportStatus,
      accessLevel: support.accessLevel as AccessLevel,

      urlFichier: support.urlFichier,
      mimeType: support.mimeType,
      tailleMo: support.tailleMo,
      dureeSecondes: support.dureeSecondes,

      ordre: support.ordre,

      isStreamable: support.isStreamable,
      isOfflineAllowed: support.isOfflineAllowed,
      isDownloadable: false,

      createdAt: support.createdAt,
      updatedAt: support.updatedAt
    };
  }

  // ─────────────────────────────
  // MAPPING PRISMA → DOMAIN
  // ─────────────────────────────
  private toDomain(raw: any): Support {
    return Support.reconstitute({
      id: raw.id,
      moduleId: raw.moduleId,
      titre: raw.titre,
      description: raw.description,
      type: raw.type,
      urlFichier: raw.urlFichier,
      mimeType: raw.mimeType,
      tailleMo: raw.tailleMo,
      dureeSecondes: raw.dureeSecondes,
      ordre: raw.ordre,

      isStreamable: raw.isStreamable,
      isOfflineAllowed: raw.isOfflineAllowed,
      isDownloadable: raw.isDownloadable,

      accessLevel: raw.accessLevel,
      status: raw.status,
      version: raw.version,

      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt
    });
  }

  // ─────────────────────────────
  // CREATE
  // ─────────────────────────────
  public async create(support: Support): Promise<Support> {

    const created = await this.prisma.support.create({
      data: this.toPersistence(support)
    });

    return this.toDomain(created);
  }

  // ─────────────────────────────
  // FIND BY ID
  // ─────────────────────────────
  async findById(id: string): Promise<Support | null> {

    const support = await this.prisma.support.findUnique({
      where: { id }
    });

    if (!support) return null;

    return this.toDomain(support);
  }

  // ─────────────────────────────
  // FIND BY MODULE
  // ─────────────────────────────
  async findByModuleId(moduleId: string): Promise<Support[]> {

    const supports = await this.prisma.support.findMany({
      where: {
        moduleId,
        status: SupportStatus.PUBLIE
      },
      orderBy: {
        ordre: "asc"
      }
    });

    return supports.map(s => this.toDomain(s));
  }

  // ─────────────────────────────
  // UPDATE
  // ─────────────────────────────
  async update(support: Support): Promise<Support> {

    const updated = await this.prisma.support.update({
      where: { id: support.id },
      data: {
        titre: support.titre,
        description: support.description,
        urlFichier: support.urlFichier,
        updatedAt: new Date()
      }
    });

    return this.toDomain(updated);
  }

  // ─────────────────────────────
  // DELETE
  // ─────────────────────────────
  async delete(id: string): Promise<void> {

    await this.prisma.support.delete({
      where: { id }
    });
  }

  // ─────────────────────────────
  // LIST + FILTER + PAGINATION
  // ─────────────────────────────
  public async findAll(
    filters: SupportQueryFilters = {}
  ): Promise<PaginatedResult<Support>> {

    const {
      
      type,
      accessLevel,
      status,
      search,
      page = 1,
      limit = 12,
      sortBy = "createdAt",
      sortOrder = "desc"
    } = filters;

    const skip = (page - 1) * limit;

    // ─────────────────────────────
    // WHERE SAFE (FIX PRISMA TYPES)
    // ─────────────────────────────
    const where: Prisma.SupportWhereInput = {
    

      ...(type && {
        type: { equals: type as TypeSupport }
      }),

      ...(accessLevel && {
        accessLevel: { equals: accessLevel as AccessLevel }
      }),

      ...(status && {
        status: { equals: status as SupportStatus }
      }),

      ...(search && {
        OR: [
          {
            titre: {
              contains: search,
              mode: "insensitive"
            }
          },
          {
            description: {
              contains: search,
              mode: "insensitive"
            }
          }
        ]
      })
    };

    const [data, total] = await Promise.all([
      this.prisma.support.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder
        }
      }),

      this.prisma.support.count({ where })
    ]);

    return {
      data: data.map(s => this.toDomain(s)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    };
  }
}