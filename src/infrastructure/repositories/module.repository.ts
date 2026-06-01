import type { PrismaClient } from "@prisma/client";

import type {
  ModuleGateway,
  ModuleQueryFilters
} from "../../domain/gateways/module.gateway.js";

import { Module } from "../../domain/entities/Module.js";

export class ModuleRepositoryPrisma
implements ModuleGateway {

  private constructor(
    private readonly prisma: PrismaClient
  ) {}

  public static create(prisma: PrismaClient) {
    return new ModuleRepositoryPrisma(prisma);
  }

  // ─────────────────────────────
  // CREATE
  // ─────────────────────────────

  public async create(module: Module): Promise<Module> {
    const created = await this.prisma.module.create({
      data: this.toPersistence(module)
    });

    return this.toDomain(created);
  }

  // ─────────────────────────────
  // FIND BY ID
  // ─────────────────────────────

  public async findById(id: string): Promise<Module | null> {
    const data = await this.prisma.module.findUnique({
      where: { id }
    });

    return data ? this.toDomain(data) : null;
  }

  // ─────────────────────────────
  // FIND BY FORMATION
  // ─────────────────────────────

  public async findByFormationId(
    formationId: string,
    filters?: ModuleQueryFilters
  ): Promise<Module[]> {

    const data = await this.prisma.module.findMany({
      where: {
        formationId,
        ...(filters?.estGratuit !== undefined && {
          estGratuit: filters.estGratuit
        }),
        ...(filters?.search && {
          titre: {
            contains: filters.search,
            mode: "insensitive"
          }
        })
      },
      orderBy: {
        ordre: "asc"
      }
    });

    return data.map(d => this.toDomain(d));
  }

  // ─────────────────────────────
  // EXISTS BY ID
  // ─────────────────────────────

  public async existsById(id: string): Promise<boolean> {
    const count = await this.prisma.module.count({
      where: { id }
    });

    return count > 0;
  }

  // ─────────────────────────────
  // EXISTS ORDRE
  // ─────────────────────────────

  public async existsOrdre(
    formationId: string,
    ordre: number
  ): Promise<boolean> {

    const count = await this.prisma.module.count({
      where: {
        formationId,
        ordre
      }
    });

    return count > 0;
  }

  // ─────────────────────────────
  // UPDATE
  // ─────────────────────────────

  public async update(module: Module): Promise<Module> {

    const updated = await this.prisma.module.update({
      where: { id: module.id },
      data: this.toPersistence(module)
    });

    return this.toDomain(updated);
  }

  // ─────────────────────────────
  // DELETE
  // ─────────────────────────────

  public async delete(id: string): Promise<void> {
    await this.prisma.module.delete({
      where: { id }
    });
  }

  // ─────────────────────────────
  // MAPPING
  // ─────────────────────────────

  private toPersistence(module: Module) {
    return {
      id: module.id,
      formationId: module.formationId,
      titre: module.titre,
      description: module.description ?? null,
      ordre: module.ordre,
      duree: module.duree,
      image: module.image ?? null,
      tuto: module.tuto ?? null,
      prerequisIds: module.prerequisIds,
      estGratuit: module.estGratuit,
      createdAt: module.createdAt,
      updatedAt: module.updatedAt
    };
  }

  private toDomain(raw: any): Module {
    return Module.reconstitute({
      id: raw.id,
      formationId: raw.formationId,
      titre: raw.titre,
      description: raw.description ?? null,
      ordre: raw.ordre,
      duree: raw.duree,
      image: raw.image ?? null,
      tuto: raw.tuto ?? null,
      prerequisIds: raw.prerequisIds ?? [],
      estGratuit: raw.estGratuit,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt
    });
  }
}