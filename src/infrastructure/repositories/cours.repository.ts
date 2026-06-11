// src/infrastructure/repositories/cours.repository.ts

import { Prisma, PrismaClient, TypeCours } from "@prisma/client";
import { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import { CoursQueryFilters } from "../../domain/dtos/cours.dtos.js";
import { Cours } from "../../domain/entities/Cours.js";
import { PaginatedResult } from "../../shared/constant.js";
import { Support } from "../../domain/entities/Support.js";

export class CoursRepositoryPrisma implements CoursGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new CoursRepositoryPrisma(prisma);
  }

  private toPersistence(cours: Cours) {
    return {
      id: cours.id,
      moduleId: cours.moduleId,
      titre: cours.titre,
      description: cours.description,
      ordre: cours.ordre,
      dureeMinutes: cours.dureeMinutes,
      typeCours: cours.typeCours as TypeCours,
      resume: cours.resume,
      estGratuit: cours.estGratuit,
      estDebloque: cours.estDebloque,
      vueCount: cours.vueCount,
      createdAt: cours.createdAt,
      updatedAt: cours.updatedAt,
    };
  }

  private toDomain(raw: any): Cours {
    let supportEntity = null;
    if (raw.support) {
      supportEntity = Support.reconstitute({
        id: raw.support.id,
        coursId: raw.support.coursId,
        titre: raw.support.titre,
        description: raw.support.description,
        type: raw.support.type,
        urlFichier: raw.support.urlFichier,
        mimeType: raw.support.mimeType,
        tailleMo: raw.support.tailleMo,
        dureeSecondes: raw.support.dureeSecondes,
        ordre: raw.support.ordre,
        isStreamable: raw.support.isStreamable,
        isOfflineAllowed: raw.support.isOfflineAllowed,
        accessLevel: raw.support.accessLevel,
        status: raw.support.status,
        version: raw.support.version,
        createdAt: raw.support.createdAt,
        updatedAt: raw.support.updatedAt,
      });
    }

    return Cours.reconstitute({
      id: raw.id,
      moduleId: raw.moduleId,
      titre: raw.titre,
      description: raw.description ?? null,
      ordre: raw.ordre,
      dureeMinutes: raw.dureeMinutes,
      typeCours: raw.typeCours,
      resume: raw.resume ?? null,
      estGratuit: raw.estGratuit,
      estDebloque: raw.estDebloque,
      vueCount: raw.vueCount,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      support: supportEntity,
    });
  }

  public async save(cours: Cours): Promise<Cours> {
    const created = await this.prisma.cours.create({
      data: this.toPersistence(cours),
    });
    return this.toDomain(created);
  }

  public async findById(id: string): Promise<Cours | null> {
    const cours = await this.prisma.cours.findUnique({
      where: { id },
      include: { 
        support: true
      },
    });
    return cours ? this.toDomain(cours) : null;
  }

  public async findByModuleId(moduleId: string): Promise<Cours[]> {
    const cours = await this.prisma.cours.findMany({
      where: { moduleId },
      orderBy: { ordre: "asc" },
      include: { support: true },
    });
    return cours.map((c) => this.toDomain(c));
  }

  public async findByIdAndModule(id: string, moduleId: string): Promise<Cours | null> {
    const cours = await this.prisma.cours.findFirst({
      where: { id, moduleId },
      include: { support: true },
    });
    return cours ? this.toDomain(cours) : null;
  }

  public async findFirstCoursByModule(moduleId: string): Promise<Cours | null> {
    const cours = await this.prisma.cours.findFirst({
      where: { moduleId },
      orderBy: { ordre: "asc" },
    });
    return cours ? this.toDomain(cours) : null;
  }

  public async findPreviousCours(moduleId: string, currentOrdre: number): Promise<Cours | null> {
    const cours = await this.prisma.cours.findFirst({
      where: {
        moduleId,
        ordre: currentOrdre - 1,
      },
    });
    return cours ? this.toDomain(cours) : null;
  }

  public async update(cours: Cours): Promise<Cours> {
    const updated = await this.prisma.cours.update({
      where: { id: cours.id },
      data: {
        titre: cours.titre,
        description: cours.description,
        ordre: cours.ordre,
        dureeMinutes: cours.dureeMinutes,
        typeCours: cours.typeCours as TypeCours,
        resume: cours.resume,
        estGratuit: cours.estGratuit,
        estDebloque: cours.estDebloque,
        vueCount: cours.vueCount,
        updatedAt: new Date(),
      },
    });
    return this.toDomain(updated);
  }

  public async delete(id: string): Promise<void> {
    await this.prisma.cours.delete({ where: { id } });
  }

  public async findAll(filters: CoursQueryFilters = {}): Promise<PaginatedResult<Cours>> {
    const { moduleId, typeCours, search, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;
    const where: Prisma.CoursWhereInput = {
      ...(moduleId && { moduleId }),
      ...(typeCours && { typeCours }),
      ...(search && { titre: { contains: search, mode: "insensitive" } }),
    };

    const [data, total] = await Promise.all([
      this.prisma.cours.findMany({ where, skip, take: limit, orderBy: { ordre: "asc" } }),
      this.prisma.cours.count({ where }),
    ]);

    return {
      data: data.map((c) => this.toDomain(c)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    };
  }

  public async incrementerVue(coursId: string): Promise<void> {
    await this.prisma.cours.update({
      where: { id: coursId },
      data: { vueCount: { increment: 1 } },
    });
  }

  public async updateDebloque(coursId: string, estDebloque: boolean): Promise<void> {
    await this.prisma.cours.update({
      where: { id: coursId },
      data: { estDebloque, updatedAt: new Date() },
    });
  }
}