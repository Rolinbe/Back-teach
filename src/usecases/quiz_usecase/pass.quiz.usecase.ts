// src/usecases/quiz_usecase/pass.quiz.usecase.ts

import { QuizAttempt } from "../../domain/entities/QuizAttempt.js";
import type { QuizGateway } from "../../domain/gateways/quiz.gateway.js";
import type { GamificationGateway } from "../../domain/gateways/gamification.gateway.js";
import { XP_REWARDS } from "../../shared/constant.js";

export interface PassQuizInputDTO {
  userId: string;
  quizId: string;
  reponses: Record<string, string>;
  dureeSecondes: number;
}

export class PassQuizUseCase {
  private constructor(
    private readonly quizGateway: QuizGateway,
    private readonly gamificationGateway?: GamificationGateway
  ) {}

  public static create(
    quizGateway: QuizGateway,
    gamificationGateway?: GamificationGateway
  ): PassQuizUseCase {
    return new PassQuizUseCase(quizGateway, gamificationGateway);
  }

  public async execute(dto: PassQuizInputDTO) {
    const quiz = await this.quizGateway.findById(dto.quizId);
    if (!quiz) {
      throw new Error("Quiz non trouvé");
    }
    if (!quiz.actif) {
      throw new Error("Ce quiz n'est pas actif");
    }
    if (quiz.questions.length === 0) {
      throw new Error("Ce quiz ne contient aucune question");
    }

    const reponses = dto.reponses ?? {};
    let score = 0;
    let maxScore = 0;

    const correction = quiz.questions.map((q) => {
      maxScore += q.points;
      const userReponse = reponses[q.id];
      const bonneReponse = String(q.reponseCorrecte ?? "").trim().toLowerCase();
      const reponseUtilisateur = String(userReponse ?? "").trim().toLowerCase();
      const correct =
        userReponse !== undefined &&
        userReponse !== null &&
        reponseUtilisateur.length > 0 &&
        reponseUtilisateur === bonneReponse;
      if (correct) {
        score += q.points;
      }
      return {
        questionId: q.id,
        question: q.question,
        reponseUtilisateur: userReponse ?? null,
        correct,
      };
    });

    const pourcentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const reussi = pourcentage >= quiz.seuilReussite;

    const nbTentative = (await this.quizGateway.countAttempts(dto.quizId, dto.userId)) + 1;

    const attempt = QuizAttempt.create({
      userId: dto.userId,
      quizId: dto.quizId,
      score,
      maxScore,
      pourcentage,
      reussi,
      reponses: reponses as Record<string, any>,
      dureeSecondes: dto.dureeSecondes ?? 0,
      nbTentative,
    });

    const saved = await this.quizGateway.saveAttempt(attempt);

    // RG-GAM-001 : récompenser en XP
    if (this.gamificationGateway) {
      try {
        await this.gamificationGateway.awardXp(
          dto.userId,
          reussi ? XP_REWARDS.QUIZ_REUSSI : XP_REWARDS.QUIZ_TENTATIVE,
          reussi ? "QUIZ_REUSSI" : undefined
        );
      } catch (error: any) {
        console.error("❌ [PassQuizUseCase] Échec attribution XP:", error?.message);
      }
    }

    return {
      ...saved.toPublic(),
      pourcentage,
      reussi,
      seuilReussite: quiz.seuilReussite,
      correction,
    };
  }
}
