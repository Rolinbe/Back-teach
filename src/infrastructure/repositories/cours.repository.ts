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

  // ✅ Conversion des supports (tableau) vers l'entité
private toDomain(raw: any): Cours {
  let supportsEntities: Support[] = [];
  
  // ✅ CORRECTION : utiliser "support" (singulier) car c'est le nom de la relation
  // Dans votre schéma Prisma : model Cours { support Support[] }
  if (raw.support && raw.support.length > 0) {
    supportsEntities = raw.support.map((s: any) => Support.reconstitute({
      id: s.id,
      coursId: s.coursId,
      titre: s.titre,
      description: s.description,
      type: s.type,
      urlFichier: s.urlFichier,
      mimeType: s.mimeType,
      tailleMo: s.tailleMo,
      dureeSecondes: s.dureeSecondes,
      ordre: s.ordre,
      isStreamable: s.isStreamable,
      isOfflineAllowed: s.isOfflineAllowed,
      accessLevel: s.accessLevel,
      status: s.status,
      version: s.version,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    }));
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
    supports: supportsEntities, // ← Nom du champ dans l'entité (peut rester "supports")
  });
}

  // ✅ Récupère un cours avec TOUS ses supports
  public async findByIdWithSupports(id: string): Promise<Cours | null> {
    const cours = await this.prisma.cours.findUnique({
      where: { id },
      include: {
        support: {  // ✅ "supports" (pluriel) pour 1:N
          orderBy: { ordre: "asc" }
        }
      },
    });
    return cours ? this.toDomain(cours) : null;
  }

  // ✅ Récupère un cours avec ses supports
  public async findById(id: string): Promise<Cours | null> {
    const cours = await this.prisma.cours.findUnique({
      where: { id },
      include: { 
        support: {  // ✅ "supports" (pluriel)
          orderBy: { ordre: "asc" }
        }
      },
    });
    return cours ? this.toDomain(cours) : null;
  }

  // ✅ Récupère tous les cours d'un module avec leurs supports
  public async findByModuleId(moduleId: string): Promise<Cours[]> {
    const cours = await this.prisma.cours.findMany({
      where: { moduleId },
      orderBy: { ordre: "asc" },
      include: { 
        support: {  // ✅ "supports" (pluriel)
          orderBy: { ordre: "asc" }
        }
      },
    });
    return cours.map((c) => this.toDomain(c));
  }

  // ✅ Récupère un cours par ID et module
  public async findByIdAndModule(id: string, moduleId: string): Promise<Cours | null> {
    const cours = await this.prisma.cours.findFirst({
      where: { id, moduleId },
      include: { 
        support: {
          orderBy: { ordre: "asc" }
        }
      },
    });
    return cours ? this.toDomain(cours) : null;
  }

  // ✅ Récupère le premier cours d'un module
  public async findFirstCoursByModule(moduleId: string): Promise<Cours | null> {
    const cours = await this.prisma.cours.findFirst({
      where: { moduleId },
      orderBy: { ordre: "asc" },
    });
    return cours ? this.toDomain(cours) : null;
  }

  // ✅ Récupère le cours précédent dans le même module
  public async findPreviousCours(moduleId: string, currentOrdre: number): Promise<Cours | null> {
    const cours = await this.prisma.cours.findFirst({
      where: {
        moduleId,
        ordre: currentOrdre - 1,
      },
    });
    return cours ? this.toDomain(cours) : null;
  }

  // ✅ Sauvegarde un nouveau cours
  public async save(cours: Cours): Promise<Cours> {
    const created = await this.prisma.cours.create({
      data: this.toPersistence(cours),
    });
    return this.toDomain(created);
  }

  // ✅ Met à jour un cours existant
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

  // ✅ Supprime un cours (les supports sont supprimés en cascade)
  public async delete(id: string): Promise<void> {
    if (!id) {
      throw new Error("L'ID du cours est requis");
    }
    await this.prisma.cours.delete({ where: { id } });
  }

  // ✅ Liste paginée des cours avec filtres
  public async findAll(filters: CoursQueryFilters = {}): Promise<PaginatedResult<Cours>> {
    const { moduleId, typeCours, search, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;
    const where: Prisma.CoursWhereInput = {
      ...(moduleId && { moduleId }),
      ...(typeCours && { typeCours }),
      ...(search && { titre: { contains: search, mode: "insensitive" } }),
    };

    const [data, total] = await Promise.all([
      this.prisma.cours.findMany({ 
        where, 
        skip, 
        take: limit, 
        orderBy: { ordre: "asc" },
        include: {
          support: {  // ✅ Inclure les supports
            orderBy: { ordre: "asc" }
          }
        }
      }),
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

  // ✅ Incrémente le compteur de vues
  public async incrementerVue(coursId: string): Promise<void> {
    await this.prisma.cours.update({
      where: { id: coursId },
      data: { vueCount: { increment: 1 } },
    });
  }

  // ✅ Met à jour le statut débloqué du cours
  public async updateDebloque(coursId: string, estDebloque: boolean): Promise<void> {
    await this.prisma.cours.update({
      where: { id: coursId },
      data: { estDebloque, updatedAt: new Date() },
    });
  }
}