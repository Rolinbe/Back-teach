// src/infrastructure/repositories/cours.repository.ts

import { Prisma, PrismaClient, TypeCours } from "@prisma/client";
import { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import type { ProgressionGateway } from "../../domain/gateways/progression.gateway.js";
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
  private constructor(
    private readonly prisma: PrismaClient,
    private readonly progressionGateway?: ProgressionGateway
  ) {}

  public static create(prisma: PrismaClient, progressionGateway?: ProgressionGateway) {
    return new CoursRepositoryPrisma(prisma, progressionGateway);
  }

  private toPersistence(cours: Cours) {
    return {
      id: cours.id,
      moduleId: cours.moduleId,
      titre: cours.titre,
      titreMg: cours.titreMg,
      description: cours.description,
      descriptionMg: cours.descriptionMg,
      ordre: cours.ordre,
      dureeMinutes: cours.dureeMinutes,
      typeCours: cours.typeCours as TypeCours,
      resume: cours.resume,
      resumeMg: cours.resumeMg,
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
        titreMg: s.titreMg ?? null,
        description: s.description,
        descriptionMg: s.descriptionMg ?? null,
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
      titreMg: raw.titreMg ?? null,
      description: raw.description ?? null,
      descriptionMg: raw.descriptionMg ?? null,
      ordre: raw.ordre,
      dureeMinutes: raw.dureeMinutes,
      typeCours: raw.typeCours,
      resume: raw.resume ?? null,
      resumeMg: raw.resumeMg ?? null,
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
          titreMg: cours.titreMg,
          description: cours.description,
          descriptionMg: cours.descriptionMg,
          ordre: cours.ordre,
          dureeMinutes: cours.dureeMinutes,
          typeCours: cours.typeCours as TypeCours,
          resume: cours.resume,
          resumeMg: cours.resumeMg,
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
  // SUIVI DE LECTURE (marquage "lu")
  // ─────────────────────────────────────────

  public async estCoursLu(coursId: string, userId: string): Promise<boolean> {
    const lu = await withRetrySilent(async () => {
      const cours = await this.prisma.cours.findUnique({
        where: { id: coursId },
        select: { module: { select: { formationId: true } } },
      });
      if (!cours) return false;

      const progression = await this.prisma.progression.findUnique({
        where: { userId_formationId: { userId, formationId: cours.module.formationId } },
        select: { coursProgressions: true },
      });
      if (!progression) return false;

      const coursProgressions = (progression.coursProgressions ?? {}) as Record<
        string,
        { lu?: boolean }
      >;
      return coursProgressions[coursId]?.lu === true;
    }, 3, `estCoursLu:${coursId}`);

    return lu ?? false;
  }

  public async marquerCoursLu(
    coursId: string,
    userId: string,
  ): Promise<{ lu: boolean; pourcentage: number }> {
    return withRetry(async () => {
      const result = await this.prisma.$transaction(async (tx) => {
        await tx.cours.update({
          where: { id: coursId },
          data: { vueCount: { increment: 1 } },
        });

        const cours = await tx.cours.findUnique({
          where: { id: coursId },
          select: { module: { select: { formationId: true } } },
        });
        if (!cours) throw new Error("Cours non trouvé");

        const formationId = cours.module.formationId;

        const [totalCours, existingProgression] = await Promise.all([
          tx.cours.count({ where: { module: { formationId } } }),
          tx.progression.findUnique({
            where: { userId_formationId: { userId, formationId } },
            select: { coursProgressions: true },
          }),
        ]);

        const coursProgressions = {
          ...((existingProgression?.coursProgressions ?? {}) as Record<
            string,
            { lu?: boolean; luAt?: string }
          >),
          [coursId]: { lu: true, luAt: new Date().toISOString() },
        };

        const luCount = Object.values(coursProgressions).filter((v) => v.lu === true).length;
        const pourcentage =
          totalCours > 0 ? Math.min(100, Math.round((luCount / totalCours) * 100)) : 0;

        await tx.progression.upsert({
          where: { userId_formationId: { userId, formationId } },
          create: {
            userId,
            formationId,
            pourcentage,
            dateDerniereActivite: new Date(),
            coursProgressions,
          },
          update: {
            pourcentage,
            dateDerniereActivite: new Date(),
            coursProgressions,
          },
        });

        await tx.enrollment.updateMany({
          where: { userId, formationId },
          data: {
            progressPercent: pourcentage,
            lastAccessedAt: new Date(),
          },
        });

        return { lu: true, pourcentage, formationId };
      });

      // Lot A : recalcul de la progression (machines d'état module, quiz compris)
      if (this.progressionGateway && result.formationId) {
        try {
          const etats = await this.progressionGateway.recalculerProgressionEtats(
            userId,
            result.formationId
          );
          return { lu: true, pourcentage: etats.pourcentage };
        } catch (error: any) {
          console.error(
            "❌ [CoursRepository] Échec recalcul progression:",
            error?.message
          );
        }
      }
      return result;
    }, 3, `marquerCoursLu:${coursId}`);
  }

  // ─────────────────────────────────────────
  // SUIVI DE LECTURE VIDÉO/AUDIO (position + complétion)
  // ─────────────────────────────────────────

  public async getSupportsProgressions(
    coursId: string,
    userId: string,
  ): Promise<Record<string, { positionSecondes: number; termine: boolean }>> {
    const result = await withRetrySilent(async () => {
      const cours = await this.prisma.cours.findUnique({
        where: { id: coursId },
        select: { module: { select: { formationId: true } } },
      });
      if (!cours) return {};

      const progression = await this.prisma.progression.findUnique({
        where: { userId_formationId: { userId, formationId: cours.module.formationId } },
        select: { supportsProgressions: true },
      });
      if (!progression) return {};

      return (progression.supportsProgressions ?? {}) as Record<
        string,
        { positionSecondes: number; termine: boolean }
      >;
    }, 3, `getSupportsProgressions:${coursId.substring(0, 8)}`);

    return result ?? {};
  }

  public async sauvegarderSupportProgression(
    coursId: string,
    supportId: string,
    userId: string,
    position: { positionSecondes: number; termine: boolean },
  ): Promise<{ supportId: string; positionSecondes: number; termine: boolean }> {
    return withRetry(async () => {
      return this.prisma.$transaction(async (tx) => {
        const support = await tx.support.findFirst({
          where: { id: supportId, coursId },
          select: { cours: { select: { module: { select: { formationId: true } } } } },
        });
        if (!support) throw new Error("Support non trouvé");

        const formationId = support.cours.module.formationId;

        const existingProgression = await tx.progression.findUnique({
          where: { userId_formationId: { userId, formationId } },
          select: { supportsProgressions: true },
        });

        const supportsProgressions = {
          ...((existingProgression?.supportsProgressions ?? {}) as Record<
            string,
            { positionSecondes: number; termine: boolean; updatedAt?: string }
          >),
          [supportId]: {
            positionSecondes: Math.max(0, Math.floor(position.positionSecondes)),
            termine: Boolean(position.termine),
            updatedAt: new Date().toISOString(),
          },
        };

        await tx.progression.upsert({
          where: { userId_formationId: { userId, formationId } },
          create: {
            userId,
            formationId,
            dateDerniereActivite: new Date(),
            supportsProgressions,
          },
          update: {
            dateDerniereActivite: new Date(),
            supportsProgressions,
          },
        });

        return {
          supportId,
          positionSecondes: Math.max(0, Math.floor(position.positionSecondes)),
          termine: Boolean(position.termine),
        };
      });
    }, 3, `sauvegarderSupportProgression:${supportId.substring(0, 8)}`);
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