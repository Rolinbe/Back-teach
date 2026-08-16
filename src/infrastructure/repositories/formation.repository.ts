// src/infrastructure/repositories/formation.repository.prisma.ts

import {
  PrismaClient,
  Prisma,
  FormationStatus,
  FormationNiveau,
  Volet,
} from "@prisma/client";

import { Formation } from "../../domain/entities/Formation.js";
import type { FormationGateway, FormationQueryFilters } from "../../domain/gateways/formation.gateway.js";
import type { PaginatedResult } from "../../shared/constant.js";
import { withRetry, withRetrySilent, withRetryDefault } from "./prisma.util.js";

export class FormationRepositoryPrisma implements FormationGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new FormationRepositoryPrisma(prisma);
  }

 private toPersistence(formation: Formation) {
    return {
      id: formation.id,
      titre: formation.titre,
      titreMg: formation.titreMg ?? null,
      description: formation.description,
      descriptionMg: formation.descriptionMg ?? null,
      objectifs: formation.objectifs ?? [],
      volet: formation.volet as Volet,
      niveau: formation.niveau as FormationNiveau,
      statut: formation.statut as FormationStatus,
      dureeEstimee: formation.dureeEstimee,
      imageUrl: formation.imageUrl ?? null,
      previewUrl: formation.previewUrl ?? null,
      createurId: formation.createurId ?? null,
      validateurId: formation.validateurId ?? null,
      dateValidation: formation.dateValidation ?? null,
      totalInscrits: formation.totalInscrits,
      noteMoyenne: formation.noteMoyenne ?? null,
      // rectificationReason: formation.rectificationReason ?? null,
      // archiveReason: formation.archiveReason ?? null,
      createdAt: formation.createdAt,
      updatedAt: formation.updatedAt,
    };
  }

private toDomain(raw: any): Formation {
    return Formation.reconstitute({
      id: raw.id,
      titre: raw.titre,
      titreMg: raw.titreMg ?? null,
      description: raw.description,
      descriptionMg: raw.descriptionMg ?? null,
      objectifs: raw.objectifs ?? [],
      volet: raw.volet,
      niveau: raw.niveau,
      statut: raw.statut,
      dureeEstimee: raw.dureeEstimee,
      imageUrl: raw.imageUrl ?? null,
      previewUrl: raw.previewUrl ?? null,
      createurId: raw.createurId ?? null,
      validateurId: raw.validateurId ?? null,
      dateValidation: raw.dateValidation ?? null,
      totalInscrits: raw.totalInscrits ?? 0,
      noteMoyenne: raw.noteMoyenne ?? null,
      nombreModules: raw.modules?.length ?? 0,
      // rectificationReason: raw.rectificationReason ?? null,
      // archiveReason: raw.archiveReason ?? null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
  // ─────────────────────────────────────────
  // MÉTHODES AVEC RETRY
  // ─────────────────────────────────────────

  public async save(formation: Formation): Promise<Formation> {
    return withRetry(async () => {
      const created = await this.prisma.formation.create({
       data: this.toPersistence(formation),
      });
      return this.toDomain(created);
    }, 3, `save:${formation.titre.substring(0, 20)}`);
  }

  public async findById(id: string): Promise<Formation | null> {
    return withRetrySilent(async () => {
      const formation = await this.prisma.formation.findUnique({
        where: { id },
        include: {
          modules: {
            include: {
              cours: {
                include: {
                  support: true,
                },
              },
            },
          },
        },
      });
      return formation ? this.toDomain(formation) : null;
    }, 3, `findById:${id}`);
  }

  public async findByIdAndVolet(id: string, volet: Volet): Promise<Formation | null> {
    return withRetrySilent(async () => {
      const formation = await this.prisma.formation.findFirst({
        where: {
          id,
          volet,
          statut: FormationStatus.PUBLIE,
        },
        include: {
          modules: {
            where: { estGratuit: true },
            include: {
              cours: {
                where: { estGratuit: true },
                include: { support: true },
              },
            },
          },
        },
      });
      return formation ? this.toDomain(formation) : null;
    }, 3, `findByIdAndVolet:${id}`);
  }

  public async update(formation: Formation): Promise<Formation> {
    return withRetry(async () => {
      const updated = await this.prisma.formation.update({
        where: { id: formation.id },
        data: {
          titre: formation.titre,
          titreMg: formation.titreMg ?? null,
          description: formation.description,
          descriptionMg: formation.descriptionMg ?? null,
          objectifs: formation.objectifs,
          volet: formation.volet as Volet,
          niveau: formation.niveau as FormationNiveau,
          statut: formation.statut as FormationStatus,
          dureeEstimee: formation.dureeEstimee,
          imageUrl: formation.imageUrl ?? null,
          previewUrl: formation.previewUrl ?? null,
          validateurId: formation.validateurId ?? null,
          dateValidation: formation.dateValidation ?? null,
          totalInscrits: formation.totalInscrits,
          noteMoyenne: formation.noteMoyenne ?? null,
          // rectificationReason: formation.rectificationReason,
          // archiveReason: formation.archiveReason,
          updatedAt: new Date(),
        },
      });
      return this.toDomain(updated);
    }, 3, `update:${formation.id}`);
  }

  public async delete(id: string): Promise<void> {
    return withRetry(async () => {
      await this.prisma.formation.delete({ where: { id } });
    }, 3, `delete:${id}`);
  }

// src/infrastructure/repositories/formation.repository.prisma.ts

public async findAll(filters: FormationQueryFilters = {}): Promise<PaginatedResult<Formation>> {
  const {
    volet,
    niveau,
    search,
    statut,
    createurId,  // ✅ AJOUTÉ
    page = 1,
    limit = 12,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = filters;

  const skip = (page - 1) * limit;
  const where: Prisma.FormationWhereInput = {
    ...(volet && { volet }),
    ...(statut && { statut }),
    ...(niveau && { niveau }),
    ...(createurId && { createurId }),  // ✅ FILTRE PAR CRÉATEUR
    ...(search && {
      OR: [
        { titre: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ],
    }),
  };

  const [data, total] = await Promise.all([
    this.prisma.formation.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        modules: true,
      },
    }),
    this.prisma.formation.count({ where }),
  ]);

  return {
    data: data.map((f) => this.toDomain(f)),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page * limit < total,
    hasPrevPage: page > 1,
  };
}

  public async findPublishedByVolet(
    volet: Volet,
    filters: Partial<FormationQueryFilters> = {}
  ): Promise<PaginatedResult<Formation>> {
    return withRetry(async () => {
      const {
        niveau,
        search,
        page = 1,
        limit = 12,
        sortBy = "createdAt",
        sortOrder = "desc",
      } = filters;

      const skip = (page - 1) * limit;
      const where: Prisma.FormationWhereInput = {
        volet,
        statut: FormationStatus.PUBLIE,
        ...(niveau && { niveau }),
        ...(search && {
          OR: [
            { titre: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }),
      };

      const [data, total] = await Promise.all([
        this.prisma.formation.findMany({
          where,
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          include: {
            modules: true,
          },
        }),
        this.prisma.formation.count({ where }),
      ]);

      return {
        data: data.map((f) => this.toDomain(f)),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      };
    }, 3, `findPublishedByVolet:${volet}`);
  }

  public async incrementerInscrits(formationId: string): Promise<void> {
    return withRetry(async () => {
      await this.prisma.formation.update({
        where: { id: formationId },
        data: { totalInscrits: { increment: 1 } },
      });
    }, 3, `incrementerInscrits:${formationId}`);
  }

  public async updateNombreModules(formationId: string, nombreModules: number): Promise<void> {
    return withRetry(async () => {
      await this.prisma.formation.update({
        where: { id: formationId },
        data: { nombreModules },
      });
    }, 3, `updateNombreModules:${formationId}`);
  }
}