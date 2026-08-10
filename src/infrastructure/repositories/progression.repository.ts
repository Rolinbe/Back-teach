// src/infrastructure/repositories/progression.repository.ts

import { PrismaClient } from "@prisma/client";
import type { ProgressionGateway, ProgressionSynthRaw } from "../../domain/gateways/progression.gateway.js";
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
            module: { formation: { id: q.quiz.module.formation.id, titre: q.quiz.module.formation.titre } },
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
}
