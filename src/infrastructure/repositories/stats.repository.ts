// src/infrastructure/repositories/stats.repository.ts

import type { PrismaClient } from "@prisma/client";

import type { StatsGateway, StatsSummary } from "../../domain/gateways/stats.gateway.js";
import { withRetry } from "./prisma.util.js";

export class StatsRepositoryPrisma implements StatsGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new StatsRepositoryPrisma(prisma);
  }

  public async exportStats(): Promise<StatsSummary> {
    return withRetry(async () => {
      const groupToMap = (rows: Array<{ key: string; count: number }>) =>
        Object.fromEntries(rows.map((r) => [r.key, r.count]));

      const [usersTotal, usersParRole, formationsTotal, formationsParStatut, modulesTotal, coursTotal, supportsTotal, enrollmentsTotal, enrollmentsParStatut, quizTotal, tentativesQuiz, messagesTotal, consignesTotal, feedbacksTotal, certificatsTotal, rendezVousTotal] =
        await Promise.all([
          this.prisma.user.count(),
          this.prisma.user.groupBy({ by: ["role"], _count: { _all: true } }).then((r) =>
            groupToMap(r.map((x) => ({ key: x.role, count: x._count._all })))
          ),
          this.prisma.formation.count(),
          this.prisma.formation.groupBy({ by: ["statut"], _count: { _all: true } }).then((r) =>
            groupToMap(r.map((x) => ({ key: x.statut, count: x._count._all })))
          ),
          this.prisma.module.count(),
          this.prisma.cours.count(),
          this.prisma.support.count(),
          this.prisma.enrollment.count(),
          this.prisma.enrollment.groupBy({ by: ["status"], _count: { _all: true } }).then((r) =>
            groupToMap(r.map((x) => ({ key: x.status, count: x._count._all })))
          ),
          this.prisma.quiz.count(),
          this.prisma.quizAttempt.count(),
          this.prisma.message.count(),
          this.prisma.consigne.count(),
          this.prisma.feedback.count(),
          this.prisma.certificat.count(),
          this.prisma.rendezVous.count(),
        ]);

      return {
        usersTotal,
        usersParRole,
        formationsTotal,
        formationsParStatut,
        modulesTotal,
        coursTotal,
        supportsTotal,
        enrollmentsTotal,
        enrollmentsParStatut,
        quizTotal,
        tentativesQuiz,
        messagesTotal,
        consignesTotal,
        feedbacksTotal,
        certificatsTotal,
        rendezVousTotal,
      };
    }, 3, "exportStats");
  }
}
