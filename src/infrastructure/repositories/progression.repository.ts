// src/infrastructure/repositories/progression.repository.ts

import { PrismaClient } from "@prisma/client";
import type { ProgressionGateway, ProgressionSynthRaw } from "../../domain/gateways/progression.gateway.js";
import {
  determinerEtatModule,
  pourcentageModule,
  type ModuleEtatInfo,
  type ProgressionEtats,
} from "../../domain/services/module_etat.js";
import { NIVEAU_PROGRESSION, SEUILS_PROGRESSION } from "../../shared/constant.js";
import { withRetry } from "./prisma.util.js";

export class ProgressionRepositoryPrisma implements ProgressionGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient): ProgressionRepositoryPrisma {
    return new ProgressionRepositoryPrisma(prisma);
  }

  public async getSyntheseData(userId: string): Promise<ProgressionSynthRaw> {
    return withRetry(async () => {
      const [progressions, quizAttempts, certificats, enrollments, cours] = await Promise.all([
        this.prisma.progression.findMany({
          where: { userId },
          include: {
            formation: {
              select: {
                id: true,
                titre: true,
                volet: true,
                dureeEstimee: true,
                nombreModules: true,
              },
            },
          },
        }),
        this.prisma.quizAttempt.findMany({
          where: { userId },
          include: {
            quiz: {
              select: {
                id: true,
                titre: true,
                module: {
                  select: {
                    id: true,
                    formation: { select: { id: true, titre: true } },
                  },
                },
              },
            },
          },
          orderBy: { date: "desc" },
        }),
        this.prisma.certificat.findMany({
          where: { userId },
          include: { formation: { select: { id: true, titre: true } } },
        }),
        this.prisma.enrollment.findMany({
          where: { userId },
          include: { formation: { select: { id: true, titre: true } } },
          orderBy: { enrolledAt: "desc" },
        }),
        this.prisma.cours.findMany({
          where: { module: { formation: { enrollments: { some: { userId } } } } },
          select: {
            id: true,
            titre: true,
            module: { select: { id: true, titre: true, formationId: true } },
          },
        }),
      ]);

      return {
        progressions: progressions.map((p) => ({
          id: p.id,
          userId: p.userId,
          formationId: p.formationId,
          pourcentage: p.pourcentage,
          niveau: p.niveau,
          validationMentor: p.validationMentor,
          dateDebut: p.dateDebut,
          dateFin: p.dateFin,
          dateDerniereActivite: p.dateDerniereActivite,
          dateValidationMentor: p.dateValidationMentor,
          tempsTotalPasse: p.tempsTotalPasse,
          coursProgressions: (p.coursProgressions ?? {}) as Record<
            string,
            { lu?: boolean; luAt?: string }
          >,
          supportsProgressions: (p.supportsProgressions ?? {}) as Record<string, unknown>,
          formation: {
            id: p.formation.id,
            titre: p.formation.titre,
            volet: p.formation.volet,
            dureeEstimee: p.formation.dureeEstimee,
            nombreModules: p.formation.nombreModules,
          },
        })),
        quizAttempts: quizAttempts.map((q) => ({
          id: q.id,
          quizId: q.quizId,
          score: q.score,
          maxScore: q.maxScore,
          pourcentage: q.pourcentage,
          reussi: q.reussi,
          date: q.date,
          quiz: {
            id: q.quiz.id,
            titre: q.quiz.titre,
            module: { id: q.quiz.module.id, formation: { id: q.quiz.module.formation.id, titre: q.quiz.module.formation.titre } },
          },
        })),
        certificats: certificats.map((c) => ({
          id: c.id,
          formationId: c.formationId,
          dateEmission: c.dateEmission,
          formation: { id: c.formation.id, titre: c.formation.titre },
        })),
        enrollments: enrollments.map((e) => ({
          id: e.id,
          formationId: e.formationId,
          enrolledAt: e.enrolledAt,
          formation: { id: e.formation.id, titre: e.formation.titre },
        })),
        cours: cours.map((c) => ({
          id: c.id,
          titre: c.titre,
          module: { id: c.module.id, titre: c.module.titre, formationId: c.module.formationId },
        })),
      };
    });
  }

  // ─────────────────────────────────────────
  // MACHINE D'ÉTAT DES MODULES (Lot A)
  // ─────────────────────────────────────────

  private async chargerContext(
    userId: string,
    formationId: string
  ): Promise<{
    modules: Array<{
      id: string;
      titre: string;
      validationHumaine: boolean;
      nbCoursTotal: number;
      coursIds: string[];
      aQuiz: boolean;
    }>;
    quizReussiParModule: Map<string, boolean>;
    quizTenteParModule: Map<string, boolean>;
    nbEchecsParModule: Map<string, number>;
    coursLus: Record<string, boolean>;
    progression: {
      id: string;
      validationMentor: boolean;
    } | null;
  }> {
    const [modules, quizAttempts] = await Promise.all([
      this.prisma.module.findMany({
        where: { formationId },
        orderBy: { ordre: "asc" },
        include: {
          cours: { select: { id: true } },
          quiz: { select: { id: true } },
        },
      }),
      this.prisma.quizAttempt.findMany({
        where: { userId, quiz: { module: { formationId } } },
        select: { quizId: true, reussi: true },
      }),
    ]);

    const progression = await this.prisma.progression.findUnique({
      where: { userId_formationId: { userId, formationId } },
      select: { id: true, validationMentor: true },
    });

    const quizReussiParModule = new Map<string, boolean>();
    const quizTenteParModule = new Map<string, boolean>();
    const nbEchecsParModule = new Map<string, number>();
    const quizModuleId = new Map<string, string>();
    for (const m of modules) {
      for (const q of m.quiz) {
        quizModuleId.set(q.id, m.id);
        quizReussiParModule.set(m.id, false);
        quizTenteParModule.set(m.id, false);
        nbEchecsParModule.set(m.id, 0);
      }
    }
    for (const a of quizAttempts) {
      const moduleId = quizModuleId.get(a.quizId);
      if (!moduleId) continue;
      quizTenteParModule.set(moduleId, true);
      if (a.reussi) {
        quizReussiParModule.set(moduleId, true);
      } else {
        nbEchecsParModule.set(moduleId, (nbEchecsParModule.get(moduleId) ?? 0) + 1);
      }
    }

    const coursLus: Record<string, boolean> = {};
    if (progression) {
      const cp = (await this.prisma.progression.findUnique({
        where: { id: progression.id },
        select: { coursProgressions: true },
      })) as { coursProgressions: Record<string, { lu?: boolean }> } | null;
      const raw = (cp?.coursProgressions ?? {}) as Record<
        string,
        { lu?: boolean }
      >;
      for (const [k, v] of Object.entries(raw)) {
        if (v?.lu) coursLus[k] = true;
      }
    }

    return {
      modules: modules.map((m) => ({
        id: m.id,
        titre: m.titre,
        validationHumaine: m.validationHumaine,
        nbCoursTotal: m.cours.length,
        coursIds: m.cours.map((c) => c.id),
        aQuiz: m.quiz.length > 0,
      })),
      quizReussiParModule,
      quizTenteParModule,
      nbEchecsParModule,
      coursLus,
      progression,
    };
  }

  private calculerEtats(
    ctx: Awaited<ReturnType<ProgressionRepositoryPrisma["chargerContext"]>>
  ): ProgressionEtats {
    const modules: ModuleEtatInfo[] = ctx.modules.map((m) => {
      const nbCoursLus = m.coursIds.filter((id) => ctx.coursLus[id]).length;
      const info: ModuleEtatInfo = {
        moduleId: m.id,
        titre: m.titre,
        etat: determinerEtatModule({
          moduleId: m.id,
          titre: m.titre,
          validationHumaine: m.validationHumaine,
          aQuiz: m.aQuiz,
          nbCoursTotal: m.nbCoursTotal,
          nbCoursLus,
          quizReussi: ctx.quizReussiParModule.get(m.id) ?? false,
          quizTente: ctx.quizTenteParModule.get(m.id) ?? false,
          nbEchecs: ctx.nbEchecsParModule.get(m.id) ?? 0,
          validationMentor: ctx.progression?.validationMentor ?? false,
        }),
        quizReussi: ctx.quizReussiParModule.get(m.id) ?? false,
        quizTente: ctx.quizTenteParModule.get(m.id) ?? false,
        nbEchecs: ctx.nbEchecsParModule.get(m.id) ?? 0,
        nbCoursTotal: m.nbCoursTotal,
        nbCoursLus,
        aQuiz: m.aQuiz,
        validationHumaine: m.validationHumaine,
        validationMentor: ctx.progression?.validationMentor ?? false,
      };
      return info;
    });

    const pourcentage =
      modules.length > 0
        ? Math.round(
            modules.reduce((acc, m) => {
              const pct = pourcentageModule({
                moduleId: m.moduleId,
                titre: m.titre,
                validationHumaine: m.validationHumaine,
                aQuiz: m.aQuiz,
                nbCoursTotal: m.nbCoursTotal,
                nbCoursLus: m.nbCoursLus,
                quizReussi: m.quizReussi,
                quizTente: m.quizTente,
                nbEchecs: m.nbEchecs,
                validationMentor: m.validationMentor,
              });
              return acc + pct;
            }, 0) / modules.length
          )
        : 0;

    let niveau: typeof NIVEAU_PROGRESSION[keyof typeof NIVEAU_PROGRESSION] =
      NIVEAU_PROGRESSION.NON_DEMARRE;
    if (pourcentage >= SEUILS_PROGRESSION.COMPLETE) niveau = NIVEAU_PROGRESSION.COMPLETE;
    else if (pourcentage >= SEUILS_PROGRESSION.AVANCE) niveau = NIVEAU_PROGRESSION.AVANCE;
    else if (pourcentage >= SEUILS_PROGRESSION.INTERMEDIAIRE) niveau = NIVEAU_PROGRESSION.INTERMEDIAIRE;
    else if (pourcentage >= SEUILS_PROGRESSION.DEBUTANT) niveau = NIVEAU_PROGRESSION.DEBUTANT;

    return { pourcentage, niveau, modules };
  }

  public async getModuleEtats(
    userId: string,
    formationId: string
  ): Promise<ProgressionEtats> {
    return withRetry(async () => {
      const ctx = await this.chargerContext(userId, formationId);
      return this.calculerEtats(ctx);
    }, 3, `getModuleEtats:${userId}:${formationId}`);
  }

  public async getModuleEtat(
    userId: string,
    moduleId: string
  ): Promise<ProgressionEtats["modules"][number] | null> {
    return withRetry(async () => {
      const module = await this.prisma.module.findUnique({
        where: { id: moduleId },
        select: { formationId: true },
      });
      if (!module) return null;
      const etats = await this.getModuleEtats(userId, module.formationId);
      return etats.modules.find((m) => m.moduleId === moduleId) ?? null;
    }, 3, `getModuleEtat:${userId}:${moduleId}`);
  }

  public async recalculerProgressionEtats(
    userId: string,
    formationId: string
  ): Promise<ProgressionEtats> {
    return withRetry(async () => {
      const ctx = await this.chargerContext(userId, formationId);
      const etats = this.calculerEtats(ctx);

      const progression = await this.prisma.progression.upsert({
        where: {
          userId_formationId: { userId, formationId },
        },
        create: {
          userId,
          formationId,
          pourcentage: etats.pourcentage,
          niveau: etats.niveau,
          dateDerniereActivite: new Date(),
        },
        update: {
          pourcentage: etats.pourcentage,
          niveau: etats.niveau,
          dateDerniereActivite: new Date(),
        },
      });

      const enrollment = await this.prisma.enrollment.findFirst({
        where: { userId, formationId },
        select: { id: true },
      });
      if (enrollment) {
        await this.prisma.enrollment.update({
          where: { id: enrollment.id },
          data: { progressPercent: etats.pourcentage },
        });
      }
      void progression;
      return etats;
    }, 3, `recalculerProgressionEtats:${userId}:${formationId}`);
  }
}
