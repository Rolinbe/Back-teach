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
      description: support.description,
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
      description: raw.description ?? null,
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

  public async save(support: Support): Promise<Support> {
    const created = await this.prisma.support.create({
      data: this.toPersistence(support),
    });
    return this.toDomain(created);
  }

  public async findById(id: string): Promise<Support | null> {
    const support = await this.prisma.support.findUnique({
      where: { id }
    });
    return support ? this.toDomain(support) : null;
  }

public async findByCoursId(coursId: string): Promise<Support | null> {
    const support = await this.prisma.support.findFirst({
      where: { coursId },
      orderBy: { ordre: "asc" },
    });
    return support ? this.toDomain(support) : null;
  }

  public async findFirstByCoursId(coursId: string): Promise<Support | null> {
    const support = await this.prisma.support.findFirst({
      where: { coursId },
      orderBy: { ordre: "asc" },
    });
    return support ? this.toDomain(support) : null;
  }

 public async update(support: Support): Promise<Support> {
    const updated = await this.prisma.support.update({
      where: { id: support.id },
      data: {
        titre: support.titre,
        description: support.description,
        ordre: support.ordre,
        accessLevel: support.accessLevel as any,
        status: support.status as any,
        updatedAt: new Date(),
        urlFichier: support.urlFichier
      },
    });
    return this.toDomain(updated);
  }

  public async delete(id: string): Promise<void> {
    await this.prisma.support.delete({ where: { id } });
  }

  public async findAll(filters: SupportQueryFilters = {}): Promise<PaginatedResult<Support>> {
    const { coursId, type, status, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;
    const where: Prisma.SupportWhereInput = {
      ...(coursId && { coursId }),
      ...(type && { type: type as any }),
      ...(status && { status: status as any }),
    };

    const [data, total] = await Promise.all([
      this.prisma.support.findMany({ where, skip, take: limit, orderBy: { ordre: "asc" } }),
      this.prisma.support.count({ where }),
    ]);

    return {
      data: data.map((s) => this.toDomain(s)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    };
  }
}