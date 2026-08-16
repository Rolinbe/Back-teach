// src/infrastructure/repositories/quiz.repository.ts

import type { PrismaClient } from "@prisma/client";

import { Quiz } from "../../domain/entities/Quiz.js";
import { QuizAttempt } from "../../domain/entities/QuizAttempt.js";
import type { QuizGateway, QuizQuestionInput } from "../../domain/gateways/quiz.gateway.js";
import { withRetry } from "./prisma.util.js";

const includeQuizQuestions = {
  questions: { orderBy: { ordre: "asc" as const } },
} as const;

export class QuizRepositoryPrisma implements QuizGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new QuizRepositoryPrisma(prisma);
  }

  private toDomain(raw: any, includeCorrection = true): Quiz {
    const questions = raw.questions?.map((q: any) => ({
      id: q.id,
      quizId: q.quizId,
      question: q.question,
      questionMg: q.questionMg ?? null,
      type: q.type,
      options: (q.options ?? []) as any[],
      reponseCorrecte: includeCorrection ? q.reponseCorrecte : "",
      points: q.points,
      ordre: q.ordre,
      createdAt: q.createdAt,
      updatedAt: q.updatedAt,
    }));

    return Quiz.reconstitute({
      id: raw.id,
      moduleId: raw.moduleId,
      titre: raw.titre,
      titreMg: raw.titreMg ?? null,
      type: raw.type,
      dureeMinute: raw.dureeMinute,
      seuilReussite: raw.seuilReussite,
      actif: raw.actif,
      questions,
      nbTentatives: raw._count?.attempts ?? undefined,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  private toAttemptDomain(raw: any): QuizAttempt {
    return QuizAttempt.reconstitute({
      id: raw.id,
      userId: raw.userId,
      quizId: raw.quizId,
      score: raw.score,
      maxScore: raw.maxScore,
      pourcentage: raw.pourcentage,
      reussi: raw.reussi,
      reponses: (raw.reponses ?? {}) as Record<string, any>,
      dureeSecondes: raw.dureeSecondes,
      nbTentative: raw.nbTentative,
      date: raw.date,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  public async save(quiz: Quiz, questions: QuizQuestionInput[]): Promise<Quiz> {
    return withRetry(async () => {
      if (!questions || questions.length === 0) {
        throw new Error("Le quiz doit contenir au moins une question");
      }
      const created = await this.prisma.$transaction(async (tx) => {
        const q = await tx.quiz.create({
          data: {
            id: quiz.id,
            moduleId: quiz.moduleId,
            titre: quiz.titre,
            titreMg: quiz.titreMg,
            type: quiz.type,
            dureeMinute: quiz.dureeMinute,
            seuilReussite: quiz.seuilReussite,
            actif: quiz.actif,
            questions: {
              create: questions.map((question) => ({
                question: question.question,
                questionMg: question.questionMg ?? null,
                type: question.type,
                options: question.options,
                reponseCorrecte: question.reponseCorrecte,
                points: question.points,
                ordre: question.ordre,
              })),
            },
          },
          include: includeQuizQuestions,
        });
        return q;
      });
      return this.toDomain(created);
    }, 3, `save:${quiz.titre.substring(0, 20)}`);
  }

  public async findById(id: string): Promise<Quiz | null> {
    return withRetry(async () => {
      const quiz = await this.prisma.quiz.findUnique({
        where: { id },
        include: includeQuizQuestions,
      });
      return quiz ? this.toDomain(quiz) : null;
    }, 3, `findById:${id}`);
  }

  public async findByModule(moduleId: string): Promise<Quiz[]> {
    return withRetry(async () => {
      const rows = await this.prisma.quiz.findMany({
        where: { moduleId },
        include: { ...includeQuizQuestions, _count: { select: { attempts: true } } },
        orderBy: { createdAt: "desc" },
      });
      return rows.map((r) => this.toDomain(r));
    }, 3, `findByModule:${moduleId}`);
  }

  public async saveAttempt(attempt: QuizAttempt): Promise<QuizAttempt> {
    return withRetry(async () => {
      const created = await this.prisma.quizAttempt.create({
        data: {
          id: attempt.id,
          userId: attempt.userId,
          quizId: attempt.quizId,
          score: attempt.score,
          maxScore: attempt.maxScore,
          pourcentage: attempt.pourcentage,
          reussi: attempt.reussi,
          reponses: attempt.reponses,
          dureeSecondes: attempt.dureeSecondes,
          nbTentative: attempt.nbTentative,
          date: attempt.date,
        },
      });
      return this.toAttemptDomain(created);
    }, 3, `saveAttempt:${attempt.id}`);
  }

  public async historyForUser(quizId: string, userId: string): Promise<QuizAttempt[]> {
    return withRetry(async () => {
      const rows = await this.prisma.quizAttempt.findMany({
        where: { quizId, userId },
        orderBy: { date: "desc" },
      });
      return rows.map((r) => this.toAttemptDomain(r));
    }, 3, `history:${quizId}:${userId}`);
  }

  public async countAttempts(quizId: string, userId: string): Promise<number> {
    return withRetry(async () => {
      return this.prisma.quizAttempt.count({ where: { quizId, userId } });
    }, 3, `count:${quizId}:${userId}`);
  }
}
