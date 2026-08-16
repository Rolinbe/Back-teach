// src/infrastructure/repositories/module.repository.ts

import type { Prisma, PrismaClient } from "@prisma/client";

import type {
  ModuleGateway,
  ModuleQueryFilters
} from "../../domain/gateways/module.gateway.js";

import { Module } from "../../domain/entities/Module.js";
import { PaginatedResult } from "../../shared/constant.js";
import { withRetry, withRetrySilent, withRetryDefault } from "./prisma.util.js";

export class ModuleRepositoryPrisma implements ModuleGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new ModuleRepositoryPrisma(prisma);
  }

  private toPersistence(module: Module) {
    return {
      id: module.id,
      formationId: module.formationId,
      titre: module.titre,
      titreMg: module.titreMg,
      description: module.description,
      descriptionMg: module.descriptionMg,
      ordre: module.ordre,
      duree: module.duree,
      prerequisIds: module.prerequisIds,
      estGratuit: module.estGratuit,
      validationHumaine: module.validationHumaine,
      image: module.image ?? null,
      createdAt: module.createdAt,
      updatedAt: module.updatedAt,
    };
  }

  private toDomain(raw: any): Module {
    return Module.reconstitute({
      id: raw.id,
      formationId: raw.formationId,
      titre: raw.titre,
      titreMg: raw.titreMg ?? null,
      description: raw.description ?? null,
      descriptionMg: raw.descriptionMg ?? null,
      ordre: raw.ordre,
      duree: raw.duree,
      prerequisIds: raw.prerequisIds ?? [],
      estGratuit: raw.estGratuit,
      validationHumaine: raw.validationHumaine ?? false,
      image: raw.image ?? null,
      nombreCours: raw._count?.cours ?? 0,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  // ─────────────────────────────────────────
  // MÉTHODES AVEC RETRY
  // ─────────────────────────────────────────

  public async save(module: Module): Promise<Module> {
    return withRetry(async () => {
      const created = await this.prisma.module.create({
        data: this.toPersistence(module),
        include: { _count: { select: { cours: true } } },
      });
      return this.toDomain(created);
    }, 3, `save:${module.titre.substring(0, 20)}`);
  }

  public async findById(id: string): Promise<Module | null> {
    return withRetrySilent(async () => {
      const module = await this.prisma.module.findUnique({
        where: { id },
        include: { _count: { select: { cours: true } } },
      });
      return module ? this.toDomain(module) : null;
    }, 3, `findById:${id}`);
  }

  public async findByFormationId(formationId: string): Promise<Module[]> {
    return withRetryDefault(
      async () => {
        const modules = await this.prisma.module.findMany({
          where: { formationId },
          orderBy: { ordre: "asc" },
          include: { _count: { select: { cours: true } } },
        });
        return modules.map((m) => this.toDomain(m));
      },
      [],
      3,
      `findByFormationId:${formationId}`
    );
  }

  public async findByIdAndFormation(id: string, formationId: string): Promise<Module | null> {
    return withRetrySilent(async () => {
      const module = await this.prisma.module.findFirst({
        where: { id, formationId },
        include: { _count: { select: { cours: true } } },
      });
      return module ? this.toDomain(module) : null;
    }, 3, `findByIdAndFormation:${id}`);
  }

  public async update(module: Module): Promise<Module> {
    return withRetry(async () => {
      const updated = await this.prisma.module.update({
        where: { id: module.id },
        data: {
          titre: module.titre,
          titreMg: module.titreMg,
          description: module.description,
          descriptionMg: module.descriptionMg,
          ordre: module.ordre,
          duree: module.duree,
          prerequisIds: module.prerequisIds,
          estGratuit: module.estGratuit,
          validationHumaine: module.validationHumaine,
          image: module.image ?? null,
          updatedAt: new Date(),
        },
        include: { _count: { select: { cours: true } } },
      });
      return this.toDomain(updated);
    }, 3, `update:${module.id}`);
  }

  public async delete(id: string): Promise<void> {
    return withRetry(async () => {
      await this.prisma.module.delete({ where: { id } });
    }, 3, `delete:${id}`);
  }

  public async findAll(filters: ModuleQueryFilters = {}): Promise<PaginatedResult<Module>> {
    return withRetry(async () => {
      const { formationId, search, page = 1, limit = 20, ordre } = filters;
      const skip = (page - 1) * limit;
      const where: Prisma.ModuleWhereInput = {
        ...(formationId && { formationId }),
        ...(ordre && { ordre }),
        ...(search && { titre: { contains: search, mode: "insensitive" } }),
      };

      const [data, total] = await Promise.all([
        this.prisma.module.findMany({
          where,
          skip,
          take: limit,
          orderBy: { ordre: "asc" },
          include: { _count: { select: { cours: true } } },
        }),
        this.prisma.module.count({ where }),
      ]);

      return {
        data: data.map((m) => this.toDomain(m)),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      };
    }, 3, 'findAll');
  }

  public async updateNombreCours(moduleId: string, nombreCours: number): Promise<void> {
    // Le nombre de cours est calculé via _count, pas besoin de stocker
    // Cette méthode peut être utilisée pour des validations supplémentaires
    // Ajout d'un log pour tracer l'appel
    console.log(`📊 updateNombreCours appelé pour module ${moduleId} avec valeur ${nombreCours}`);
    
    // Optionnel : si vous voulez stocker cette information dans un champ dédié
    // return withRetry(async () => {
    //   await this.prisma.module.update({
    //     where: { id: moduleId },
    //     data: { nombreCours },
    //   });
    // }, 2, `updateNombreCours:${moduleId}`);
  }
}