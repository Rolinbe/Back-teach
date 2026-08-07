// src/infrastructure/repositories/coach.repository.ts

import type { PrismaClient } from "@prisma/client";

import type {
  CoachGateway,
  CoachApprenantSummary,
  CoachApprenantDetail,
  ProgressionFormation,
  ApprenantConsigne,
  ApprenantFeedback,
} from "../../domain/gateways/coach.gateway.js";
import { withRetry } from "./prisma.util.js";

const includeApprenantFeedbacks = {
  formation: { select: { titre: true } },
} as const;

export class CoachRepositoryPrisma implements CoachGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new CoachRepositoryPrisma(prisma);
  }

  public async listApprenants(coachId: string): Promise<CoachApprenantSummary[]> {
    return withRetry(async () => {
      const apprenantIds = await this.findApprenantIds(coachId);
      if (apprenantIds.length === 0) return [];

      const [users, consigneCounts, feedbackCounts] = await Promise.all([
        this.prisma.user.findMany({
          where: { id: { in: apprenantIds } },
          include: {
            progressions: {
              select: { pourcentage: true, dateDerniereActivite: true },
            },
            enrollments: {
              select: { progressPercent: true, lastAccessedAt: true },
            },
          },
        }),
        this.prisma.consigne.groupBy({
          by: ["apprenantId"],
          where: { mentorId: coachId, apprenantId: { not: null } },
          _count: { _all: true },
        }),
        this.prisma.feedback.groupBy({
          by: ["apprenantId"],
          where: { coachId },
          _count: { _all: true },
        }),
      ]);

      const consigneMap = new Map(consigneCounts.map((c) => [c.apprenantId, c._count._all]));
      const feedbackMap = new Map(feedbackCounts.map((f) => [f.apprenantId, f._count._all]));

      return users.map((u) => {
        const pourcentages = u.progressions.map((p) => p.pourcentage);
        const progressions = pourcentages.length > 0 ? pourcentages : u.enrollments.map((e) => e.progressPercent ?? 0);
        const activites: Date[] = [];
        for (const p of u.progressions) if (p.dateDerniereActivite) activites.push(p.dateDerniereActivite);
        for (const e of u.enrollments) if (e.lastAccessedAt) activites.push(e.lastAccessedAt);
        const dateDerniereActivite = activites.length > 0 ? new Date(Math.max(...activites.map((d) => d.getTime()))) : null;

        return {
          id: u.id,
          nom: u.nom,
          prenom: u.prenom,
          email: u.email,
          volet: u.volet,
          photoUrl: u.photoUrl,
          statut: u.statut,
          niveauGlobal: u.niveauGlobal,
          noteMoyenne: u.noteMoyenne,
          derniereConnexion: u.derniereConnexion,
          dateDerniereActivite,
          nbFormations: u.enrollments.length,
          progressionMoyenne: progressions.length > 0 ? Math.round(progressions.reduce((a, b) => a + b, 0) / progressions.length) : 0,
          nbConsignes: consigneMap.get(u.id) ?? 0,
          nbFeedbacks: feedbackMap.get(u.id) ?? 0,
        };
      });
    }, 3, `listApprenants:${coachId.substring(0, 8)}`);
  }

  public async getApprenant(coachId: string, apprenantId: string): Promise<CoachApprenantDetail | null> {
    return withRetry(async () => {
      const isCoachOf = await this.isCoachOf(coachId, apprenantId);
      if (!isCoachOf) return null;

      const [user, consignes, feedbacks] = await Promise.all([
        this.prisma.user.findUnique({
          where: { id: apprenantId },
          include: {
            progressions: {
              select: {
                pourcentage: true,
                niveau: true,
                validationMentor: true,
                dateDerniereActivite: true,
                tempsTotalPasse: true,
                formation: { select: { id: true, titre: true } },
              },
            },
          },
        }),
        this.prisma.consigne.findMany({
          where: { mentorId: coachId, apprenantId },
          orderBy: { date: "desc" },
          select: { id: true, titre: true, description: true, date: true, type: true },
        }),
        this.prisma.feedback.findMany({
          where: { coachId, apprenantId },
          orderBy: { createdAt: "desc" },
          include: includeApprenantFeedbacks,
        }),
      ]);

      if (!user) return null;

      const progressions: ProgressionFormation[] = user.progressions.map((p) => ({
        formationId: p.formation.id,
        formationTitre: p.formation.titre,
        pourcentage: p.pourcentage,
        niveau: p.niveau,
        validationMentor: p.validationMentor,
        dateDerniereActivite: p.dateDerniereActivite,
        tempsTotalPasse: p.tempsTotalPasse,
      }));

      const consignesPublic: ApprenantConsigne[] = consignes.map((c) => ({
        id: c.id,
        titre: c.titre,
        description: c.description,
        date: c.date,
        type: c.type,
      }));

      const feedbacksPublic: ApprenantFeedback[] = feedbacks.map((f) => ({
        id: f.id,
        contenu: f.contenu,
        formationId: f.formationId,
        formationTitre: f.formation?.titre ?? null,
        createdAt: f.createdAt,
      }));

      return {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        volet: user.volet,
        photoUrl: user.photoUrl,
        bio: user.bio,
        statut: user.statut,
        niveauGlobal: user.niveauGlobal,
        noteMoyenne: user.noteMoyenne,
        derniereConnexion: user.derniereConnexion,
        progressions,
        consignes: consignesPublic,
        feedbacks: feedbacksPublic,
      };
    }, 3, `getApprenant:${apprenantId.substring(0, 8)}`);
  }

  public async isCoachOf(coachId: string, apprenantId: string): Promise<boolean> {
    return withRetry(async () => {
      const [consigne, enrollment] = await Promise.all([
        this.prisma.consigne.findFirst({
          where: { mentorId: coachId, apprenantId },
          select: { id: true },
        }),
        this.prisma.enrollment.findFirst({
          where: {
            userId: apprenantId,
            formation: { createurId: coachId },
          },
          select: { id: true },
        }),
      ]);
      return Boolean(consigne || enrollment);
    }, 3, `isCoachOf:${apprenantId.substring(0, 8)}`);
  }

  private async findApprenantIds(coachId: string): Promise<string[]> {
    const [formationIds, consigneApprenants] = await Promise.all([
      this.prisma.formation.findMany({
        where: { createurId: coachId },
        select: { id: true },
      }),
      this.prisma.consigne.findMany({
        where: { mentorId: coachId, apprenantId: { not: null } },
        select: { apprenantId: true },
        distinct: ["apprenantId"],
      }),
    ]);

    let ids = consigneApprenants
      .map((c) => c.apprenantId)
      .filter((id): id is string => id !== null);

    if (formationIds.length > 0) {
      const enrolled = await this.prisma.enrollment.findMany({
        where: {
          formationId: { in: formationIds.map((f) => f.id) },
          status: { in: ["ACTIVE", "COMPLETED"] },
        },
        select: { userId: true },
        distinct: ["userId"],
      });
      ids = ids.concat(enrolled.map((e) => e.userId));
    }

    return [...new Set(ids)];
  }
}
