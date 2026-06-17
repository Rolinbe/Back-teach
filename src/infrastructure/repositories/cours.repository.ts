// src/infrastructure/repositories/cours.repository.ts

import { Prisma, PrismaClient, TypeCours } from "@prisma/client";
import { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import { CoursQueryFilters } from "../../domain/dtos/cours.dtos.js";
import { Cours } from "../../domain/entities/Cours.js";
import { PaginatedResult } from "../../shared/constant.js";
import { Support } from "../../domain/entities/Support.js";
import { withRetry, withRetrySilent, withRetryDefault } from "./prisma.util.js";

// ✅ Cache simple pour findByModuleId
interface CacheEntry {
  data: Cours[];
  timestamp: number;
}

let coursCache: { [moduleId: string]: CacheEntry } = {};
const CACHE_TTL = 30000; // 30 secondes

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
    let supportsEntities: Support[] = [];
    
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
      supports: supportsEntities,
    });
  }

  // ─────────────────────────────────────────
  // MÉTHODES AVEC RETRY
  // ─────────────────────────────────────────

  public async findByIdWithSupports(id: string): Promise<Cours | null> {
    return withRetrySilent(async () => {
      const cours = await this.prisma.cours.findUnique({
        where: { id },
        include: {
          support: {
            orderBy: { ordre: "asc" }
          }
        },
      });
      return cours ? this.toDomain(cours) : null;
    }, 3, `findByIdWithSupports:${id}`);
  }

  public async findById(id: string): Promise<Cours | null> {
    return withRetrySilent(async () => {
      const cours = await this.prisma.cours.findUnique({
        where: { id },
        include: { 
          support: {
            orderBy: { ordre: "asc" }
          }
        },
      });
      return cours ? this.toDomain(cours) : null;
    }, 3, `findById:${id}`);
  }

  public async findByModuleId(moduleId: string): Promise<Cours[]> {
    // ✅ Vérifier le cache
    const cached = coursCache[moduleId];
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log('📦 Utilisation du cache pour moduleId:', moduleId);
      return cached.data;
    }

    try {
      const result = await withRetryDefault(
        async () => {
          const cours = await this.prisma.cours.findMany({
            where: { moduleId },
            orderBy: { ordre: "asc" },
            include: { 
              support: {
                orderBy: { ordre: "asc" }
              }
            },
          });
          return cours.map((c) => this.toDomain(c));
        },
        [], // Valeur par défaut si erreur
        3,
        `findByModuleId:${moduleId}`
      );

      // ✅ Mettre en cache
      coursCache[moduleId] = { data: result, timestamp: Date.now() };
      return result;
    } catch (error) {
      console.error("❌ Erreur findByModuleId:", error);
      // ✅ Retourner le cache même s'il est expiré plutôt que de planter
      if (cached) {
        console.log('⚠️ Utilisation du cache expiré pour moduleId:', moduleId);
        return cached.data;
      }
      throw new Error(`Erreur lors de la récupération des cours: ${error instanceof Error ? error.message : "Erreur inconnue"}`);
    }
  }

  public async findByIdAndModule(id: string, moduleId: string): Promise<Cours | null> {
    return withRetrySilent(async () => {
      const cours = await this.prisma.cours.findFirst({
        where: { id, moduleId },
        include: { 
          support: {
            orderBy: { ordre: "asc" }
          }
        },
      });
      return cours ? this.toDomain(cours) : null;
    }, 3, `findByIdAndModule:${id}`);
  }

  public async findFirstCoursByModule(moduleId: string): Promise<Cours | null> {
    return withRetrySilent(async () => {
      const cours = await this.prisma.cours.findFirst({
        where: { moduleId },
        orderBy: { ordre: "asc" },
        include: { 
          support: {
            orderBy: { ordre: "asc" }
          }
        },
      });
      return cours ? this.toDomain(cours) : null;
    }, 3, `findFirstCoursByModule:${moduleId}`);
  }

  public async findPreviousCours(moduleId: string, currentOrdre: number): Promise<Cours | null> {
    return withRetrySilent(async () => {
      const cours = await this.prisma.cours.findFirst({
        where: {
          moduleId,
          ordre: currentOrdre - 1,
        },
        include: { 
          support: {
            orderBy: { ordre: "asc" }
          }
        },
      });
      return cours ? this.toDomain(cours) : null;
    }, 3, `findPreviousCours:${moduleId}`);
  }

  public async save(cours: Cours): Promise<Cours> {
    return withRetry(async () => {
      const created = await this.prisma.cours.create({
        data: this.toPersistence(cours),
        include: { 
          support: true
        },
      });
      return this.toDomain(created);
    }, 3, `save:${cours.titre.substring(0, 20)}`);
  }

  public async update(cours: Cours): Promise<Cours> {
    return withRetry(async () => {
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
        include: { 
          support: true
        },
      });
      return this.toDomain(updated);
    }, 3, `update:${cours.id}`);
  }

  public async delete(id: string): Promise<void> {
    if (!id) {
      throw new Error("L'ID du cours est requis");
    }
    return withRetry(async () => {
      await this.prisma.cours.delete({ where: { id } });
    }, 3, `delete:${id}`);
  }

  public async findAll(filters: CoursQueryFilters = {}): Promise<PaginatedResult<Cours>> {
    return withRetry(async () => {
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
            support: {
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
    }, 3, 'findAll');
  }

  public async incrementerVue(coursId: string): Promise<void> {
    return withRetry(async () => {
      await this.prisma.cours.update({
        where: { id: coursId },
        data: { vueCount: { increment: 1 } },
      });
    }, 3, `incrementerVue:${coursId}`);
  }

  public async updateDebloque(coursId: string, estDebloque: boolean): Promise<void> {
    return withRetry(async () => {
      await this.prisma.cours.update({
        where: { id: coursId },
        data: { estDebloque, updatedAt: new Date() },
      });
    }, 3, `updateDebloque:${coursId}`);
  }

  // ─────────────────────────────────────────
  // NETTOYAGE DU CACHE (optionnel)
  // ─────────────────────────────────────────

  public clearCache(moduleId?: string): void {
    if (moduleId) {
      delete coursCache[moduleId];
      console.log(`🧹 Cache nettoyé pour moduleId: ${moduleId}`);
    } else {
      coursCache = {};
      console.log('🧹 Cache complet nettoyé');
    }
  }
}