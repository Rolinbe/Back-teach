// src/usecases/quiz_usecase/pass.quiz.usecase.ts

import { QuizAttempt } from "../../domain/entities/QuizAttempt.js";
import type { QuizGateway } from "../../domain/gateways/quiz.gateway.js";
import type { GamificationGateway } from "../../domain/gateways/gamification.gateway.js";
import type { ModuleGateway } from "../../domain/gateways/module.gateway.js";
import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { ProgressionGateway } from "../../domain/gateways/progression.gateway.js";
import type { ModuleEtat } from "../../domain/services/module_etat.js";
import { XP_REWARDS } from "../../shared/constant.js";

export interface PassQuizInputDTO {
  userId: string;
  quizId: string;
  reponses: Record<string, string>;
  dureeSecondes: number;
  role?: string;
}

const STAFF_ROLES = ["ADMIN", "MENTOR", "FORMATEUR", "PEDAGOGIQUE"];

export class PassQuizUseCase {
  private constructor(
    private readonly quizGateway: QuizGateway,
    private readonly gamificationGateway?: GamificationGateway,
    private readonly moduleGateway?: ModuleGateway,
    private readonly enrollmentGateway?: EnrollmentGateway,
    private readonly progressionGateway?: ProgressionGateway
  ) {}

  public static create(
    quizGateway: QuizGateway,
    gamificationGateway?: GamificationGateway,
    moduleGateway?: ModuleGateway,
    enrollmentGateway?: EnrollmentGateway,
    progressionGateway?: ProgressionGateway
  ): PassQuizUseCase {
    return new PassQuizUseCase(
      quizGateway,
      gamificationGateway,
      moduleGateway,
      enrollmentGateway,
      progressionGateway
    );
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

    // RG-QUIZ-002 : limiter le nombre de tentatives
    const attemptsCount = await this.quizGateway.countAttempts(dto.quizId, dto.userId);
    if (quiz.nbTentatives && attemptsCount >= quiz.nbTentatives) {
      throw new Error(`Nombre maximal de tentatives atteint (${quiz.nbTentatives})`);
    }

    // RG-QUIZ-001 : un apprenant doit être inscrit à la formation du module du quiz
    if (!STAFF_ROLES.includes(dto.role ?? "") && this.moduleGateway && this.enrollmentGateway) {
      const module = await this.moduleGateway.findById(quiz.moduleId);
      if (!module) {
        throw new Error("Le module associé à ce quiz est introuvable");
      }
      const estInscrit = await this.enrollmentGateway.isEnrolled(dto.userId, module.formationId);
      if (!estInscrit) {
        throw new Error("Vous devez être inscrit à la formation pour passer ce quiz");
      }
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
        questionMg: q.questionMg,
        reponseUtilisateur: userReponse ?? null,
        correct,
      };
    });

    const pourcentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const reussi = pourcentage >= quiz.seuilReussite;

    const nbTentative = attemptsCount + 1;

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

    // Machine d'état module (Lot A) : mise à jour de la progression après tentative
    let moduleEtat: ModuleEtat | null = null;
    if (this.progressionGateway && this.moduleGateway) {
      try {
        const module = await this.moduleGateway.findById(quiz.moduleId);
        if (module) {
          const etats = await this.progressionGateway.recalculerProgressionEtats(
            dto.userId,
            module.formationId
          );
          moduleEtat =
            etats.modules.find((m) => m.moduleId === quiz.moduleId)?.etat ?? null;
        }
      } catch (error: any) {
        console.error(
          "❌ [PassQuizUseCase] Échec recalcul progression:",
          error?.message
        );
      }
    }

    return {
      ...saved.toPublic(),
      pourcentage,
      reussi,
      seuilReussite: quiz.seuilReussite,
      correction,
      moduleEtat,
    };
  }
}
