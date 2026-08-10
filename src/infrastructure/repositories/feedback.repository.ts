// src/infrastructure/repositories/feedback.repository.ts

import type { PrismaClient } from "@prisma/client";

import type {
  FeedbackGateway,
  FeedbackInput,
  FeedbackPublic,
} from "../../domain/gateways/feedback.gateway.js";
import { withRetry } from "./prisma.util.js";

const includeFeedback = {
  coach: { select: { prenom: true, nom: true } },
  apprenant: { select: { prenom: true, nom: true } },
  formation: { select: { titre: true } },
} as const;

export class FeedbackRepositoryPrisma implements FeedbackGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new FeedbackRepositoryPrisma(prisma);
  }

  private toPublic(raw: any): FeedbackPublic {
    return {
      id: raw.id,
      coachId: raw.coachId,
      coachNom: raw.coach ? `${raw.coach.prenom} ${raw.coach.nom}` : "Coach",
      apprenantId: raw.apprenantId,
      apprenantNom: raw.apprenant ? `${raw.apprenant.prenom} ${raw.apprenant.nom}` : "",
      formationId: raw.formationId,
      formationTitre: raw.formation?.titre ?? null,
      contenu: raw.contenu,
      createdAt: raw.createdAt,
    };
  }

  public async create(feedback: FeedbackInput): Promise<FeedbackPublic> {
    return withRetry(async () => {
      const created = await this.prisma.feedback.create({
        data: {
          coachId: feedback.coachId,
          apprenantId: feedback.apprenantId,
          formationId: feedback.formationId,
          contenu: feedback.contenu,
        },
        include: includeFeedback,
      });
      return this.toPublic(created);
    }, 3, `createFeedback:${feedback.apprenantId.substring(0, 8)}`);
  }

  public async findByCoach(coachId: string): Promise<FeedbackPublic[]> {
    return withRetry(async () => {
      const rows = await this.prisma.feedback.findMany({
        where: { coachId },
        orderBy: { createdAt: "desc" },
        include: includeFeedback,
      });
      return rows.map((r) => this.toPublic(r));
    }, 3, `findByCoach:${coachId.substring(0, 8)}`);
  }

  public async findAllForApprenant(apprenantId: string): Promise<FeedbackPublic[]> {
    return withRetry(async () => {
      const rows = await this.prisma.feedback.findMany({
        where: { apprenantId },
        orderBy: { createdAt: "desc" },
        include: includeFeedback,
      });
      return rows.map((r) => this.toPublic(r));
    }, 3, `findAllForApprenant:${apprenantId.substring(0, 8)}`);
  }

  public async findByApprenant(coachId: string, apprenantId: string): Promise<FeedbackPublic[]> {
    return withRetry(async () => {
      const rows = await this.prisma.feedback.findMany({
        where: { coachId, apprenantId },
        orderBy: { createdAt: "desc" },
        include: includeFeedback,
      });
      return rows.map((r) => this.toPublic(r));
    }, 3, `findByApprenant:${apprenantId.substring(0, 8)}`);
  }
}
