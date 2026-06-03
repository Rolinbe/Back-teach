import type { Prisma, PrismaClient } from "@prisma/client";

import type {
  ModuleGateway,
  ModuleQueryFilters
} from "../../domain/gateways/module.gateway.js";

import { Module } from "../../domain/entities/Module.js";
import { PaginatedResult } from "../../shared/constant.js";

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
      description: module.description,
      ordre: module.ordre,
      duree: module.duree,
      prerequisIds: module.prerequisIds,
      estGratuit: module.estGratuit,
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
      description: raw.description ?? null,
      ordre: raw.ordre,
      duree: raw.duree,
      prerequisIds: raw.prerequisIds ?? [],
      estGratuit: raw.estGratuit,
      image: raw.image ?? null,
      nombreCours: raw._count?.cours ?? 0,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  public async save(module: Module): Promise<Module> {
    const created = await this.prisma.module.create({
      data: this.toPersistence(module),
      include: { _count: { select: { cours: true } } },
    });
    return this.toDomain(created);
  }

  public async findById(id: string): Promise<Module | null> {
    const module = await this.prisma.module.findUnique({
      where: { id },
      include: { _count: { select: { cours: true } } },
    });
    return module ? this.toDomain(module) : null;
  }

  public async findByFormationId(formationId: string): Promise<Module[]> {
    const modules = await this.prisma.module.findMany({
      where: { formationId },
      orderBy: { ordre: "asc" },
      include: { _count: { select: { cours: true } } },
    });
    return modules.map((m) => this.toDomain(m));
  }

  public async findByIdAndFormation(id: string, formationId: string): Promise<Module | null> {
    const module = await this.prisma.module.findFirst({
      where: { id, formationId },
      include: { _count: { select: { cours: true } } },
    });
    return module ? this.toDomain(module) : null;
  }

  public async update(module: Module): Promise<Module> {
    const updated = await this.prisma.module.update({
      where: { id: module.id },
      data: {
        titre: module.titre,
        description: module.description,
        ordre: module.ordre,
        duree: module.duree,
        prerequisIds: module.prerequisIds,
        estGratuit: module.estGratuit,
        image: module.image ?? null,
        updatedAt: new Date(),
      },
      include: { _count: { select: { cours: true } } },
    });
    return this.toDomain(updated);
  }

  public async delete(id: string): Promise<void> {
    await this.prisma.module.delete({ where: { id } });
  }

  public async findAll(filters: ModuleQueryFilters = {}): Promise<PaginatedResult<Module>> {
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
  }

  public async updateNombreCours(moduleId: string, nombreCours: number): Promise<void> {
    // Le nombre de cours est calculé via _count, pas besoin de stocker
    // Cette méthode peut être utilisée pour des validations supplémentaires
  }
}
