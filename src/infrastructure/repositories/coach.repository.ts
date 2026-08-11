// src/infrastructure/repositories/coach.repository.ts

import type { PrismaClient } from "@prisma/client";

import type {
  CoachGateway,
  CoachApprenantSummary,
  CoachApprenantDetail,
  CoachStats,
  ProgressionFormation,
  ApprenantConsigne,
  ApprenantFeedback,
  QuizResult,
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

  public async searchApprenants(query: string): Promise<CoachApprenantSummary[]> {
    const q = query.trim();
    return withRetry(async () => {
      const users = await this.prisma.user.findMany({
        where: {
          role: "ABONNE",
          statut: "ACTIF",
          OR: [
            { nom: { contains: q, mode: "insensitive" } },
            { prenom: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 10,
        orderBy: { createdAt: "asc" },
        include: {
          enrollments: { select: { id: true } },
        },
      });

      return users.map((u) => ({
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
        dateDerniereActivite: u.derniereConnexion,
        nbFormations: u.enrollments.length,
        progressionMoyenne: 0,
        nbConsignes: 0,
        nbFeedbacks: 0,
      }));
    }, 3, `searchApprenants:${q.substring(0, 20)}`);
  }

  public async getApprenant(coachId: string, apprenantId: string): Promise<CoachApprenantDetail | null> {
    return withRetry(async () => {
      const isCoachOf = await this.isCoachOf(coachId, apprenantId);
      if (!isCoachOf) return null;

      const [user, consignes, feedbacks, quizAttempts] = await Promise.all([
        this.prisma.user.findUnique({
          where: { id: apprenantId },
          include: {
            progressions: {
              select: {
                id: true,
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
        this.prisma.quizAttempt.findMany({
          where: { userId: apprenantId },
          orderBy: { date: "desc" },
          select: {
            id: true,
            quizId: true,
            score: true,
            maxScore: true,
            pourcentage: true,
            reussi: true,
            nbTentative: true,
            date: true,
            quiz: {
              select: {
                titre: true,
                module: {
                  select: {
                    formation: { select: { id: true, titre: true } },
                  },
                },
              },
            },
          },
        }),
      ]);

      if (!user) return null;

      const progressions: ProgressionFormation[] = user.progressions.map((p) => ({
        progressionId: p.id,
        userId: user.id,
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

      const quizsPublic: QuizResult[] = quizAttempts.map((q) => ({
        id: q.id,
        quizId: q.quizId,
        quizTitre: q.quiz.titre,
        formationId: q.quiz.module.formation.id,
        formationTitre: q.quiz.module.formation.titre,
        score: q.score,
        maxScore: q.maxScore,
        pourcentage: q.pourcentage,
        reussi: q.reussi,
        nbTentative: q.nbTentative,
        date: q.date,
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
        quizs: quizsPublic,
      };
    }, 3, `getApprenant:${apprenantId.substring(0, 8)}`);
  }

  public async getStats(coachId: string): Promise<CoachStats> {
    return withRetry(async () => {
      const apprenantIds = await this.findApprenantIds(coachId);
      const [apprenants, rdvs, quizAttempts, consigneCount, feedbackCount, validationsEnAttente] =
        await Promise.all([
          apprenantIds.length > 0
            ? this.prisma.user.findMany({
                where: { id: { in: apprenantIds } },
                select: {
                  progressions: { select: { pourcentage: true } },
                  enrollments: { select: { progressPercent: true } },
                },
              })
            : Promise.resolve([]),
          this.prisma.rendezVous.findMany({
            where: {
              mentorId: coachId,
              statut: { in: ["EN_ATTENTE", "CONFIRME"] },
              dateRdv: { gte: new Date() },
            },
            orderBy: { dateRdv: "asc" },
            take: 5,
            select: {
              id: true,
              dateRdv: true,
              dureeMinute: true,
              statut: true,
              abonne: { select: { prenom: true, nom: true } },
              mentor: { select: { prenom: true, nom: true } },
            },
          }),
          apprenantIds.length > 0
            ? this.prisma.quizAttempt.findMany({
                where: { userId: { in: apprenantIds } },
                select: { reussi: true },
              })
            : Promise.resolve([]),
          this.prisma.consigne.count({ where: { mentorId: coachId } }),
          this.prisma.feedback.count({ where: { coachId } }),
          this.prisma.progression.count({
            where: {
              userId: { in: apprenantIds.length > 0 ? apprenantIds : [] },
              validationMentor: false,
            },
          }),
        ]);

      const pourcentages: number[] = [];
      for (const u of apprenants) {
        const ps = u.progressions.map((p: any) => p.pourcentage);
        const es = u.enrollments.map((e: any) => e.progressPercent ?? 0);
        const all = ps.length > 0 ? ps : es;
        pourcentages.push(all.length > 0 ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : 0);
      }
      const progressionMoyenne =
        pourcentages.length > 0 ? Math.round(pourcentages.reduce((a, b) => a + b, 0) / pourcentages.length) : 0;

      const tauxReussiteQuiz =
        quizAttempts.length > 0
          ? Math.round((quizAttempts.filter((q) => q.reussi).length / quizAttempts.length) * 100)
          : 0;

      return {
        totalApprenants: apprenantIds.length,
        progressionMoyenne,
        tauxReussiteQuiz,
        validationsEnAttente,
        consignesEnvoyees: consigneCount,
        feedbacksEnvoyes: feedbackCount,
        prochainsRdvs: rdvs.map((r) => ({
          id: r.id,
          dateRdv: r.dateRdv,
          dureeMinute: r.dureeMinute,
          statut: r.statut,
          abonneNom: `${r.abonne.prenom} ${r.abonne.nom}`,
          mentorNom: `${r.mentor.prenom} ${r.mentor.nom}`,
        })),
      };
    }, 3, `getStats:${coachId.substring(0, 8)}`);
  }

  public async isCoachOf(coachId: string, apprenantId: string): Promise<boolean> {
    return withRetry(async () => {
      const [consigne, enrollment, assigne] = await Promise.all([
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
        this.prisma.user.findFirst({
          where: { id: apprenantId, mentorId: coachId },
          select: { id: true },
        }),
      ]);
      return Boolean(consigne || enrollment || assigne);
    }, 3, `isCoachOf:${apprenantId.substring(0, 8)}`);
  }

  public async validateProgression(
    coachId: string,
    progressionId: string,
    valide: boolean,
    niveau?: string
  ): Promise<ProgressionFormation | null> {
    return withRetry(async () => {
      const progression = await this.prisma.progression.findUnique({
        where: { id: progressionId },
        select: { id: true, userId: true, formationId: true },
      });

      if (!progression) return null;
      if (!(await this.isCoachOf(coachId, progression.userId))) return null;

      const updated = await this.prisma.progression.update({
        where: { id: progressionId },
        data: {
          validationMentor: valide,
          dateValidationMentor: valide ? new Date() : null,
          ...(niveau ? { niveau: niveau as any } : {}),
        },
        select: {
          id: true,
          pourcentage: true,
          niveau: true,
          validationMentor: true,
          dateDerniereActivite: true,
          tempsTotalPasse: true,
          formation: { select: { id: true, titre: true } },
        },
      });

      return {
        progressionId: updated.id,
        userId: progression.userId,
        formationId: updated.formation.id,
        formationTitre: updated.formation.titre,
        pourcentage: updated.pourcentage,
        niveau: updated.niveau,
        validationMentor: updated.validationMentor,
        dateDerniereActivite: updated.dateDerniereActivite,
        tempsTotalPasse: updated.tempsTotalPasse,
      };
    }, 3, `validateProgression:${progressionId.substring(0, 8)}`);
  }

  private async findApprenantIds(coachId: string): Promise<string[]> {
    const [formationIds, consigneApprenants, assignedUsers] = await Promise.all([
      this.prisma.formation.findMany({
        where: { createurId: coachId },
        select: { id: true },
      }),
      this.prisma.consigne.findMany({
        where: { mentorId: coachId, apprenantId: { not: null } },
        select: { apprenantId: true },
        distinct: ["apprenantId"],
      }),
      this.prisma.user.findMany({
        where: { mentorId: coachId, role: "ABONNE" },
        select: { id: true },
      }),
    ]);

    let ids = consigneApprenants
      .map((c) => c.apprenantId)
      .filter((id): id is string => id !== null);
    ids = ids.concat(assignedUsers.map((u) => u.id));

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
