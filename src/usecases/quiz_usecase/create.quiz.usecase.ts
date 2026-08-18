// src/usecases/quiz_usecase/create.quiz.usecase.ts

import { Quiz } from "../../domain/entities/Quiz.js";
import type { QuizGateway, QuizQuestionInput } from "../../domain/gateways/quiz.gateway.js";

export interface CreateQuizInputDTO {
  moduleId: string;
  titre: string;
  titreMg?: string | null;
  type?: "QCM" | "VRAI_FAUX" | "TEXTE_LIBRE";
  dureeMinute?: number;
  seuilReussite?: number;
  questions: QuizQuestionInput[];
}

export class CreateQuizUseCase {
  private constructor(private readonly quizGateway: QuizGateway) {}

  public static create(quizGateway: QuizGateway): CreateQuizUseCase {
    return new CreateQuizUseCase(quizGateway);
  }

  public async execute(dto: CreateQuizInputDTO) {
    if (!dto.questions || dto.questions.length === 0) {
      throw new Error("Le quiz doit contenir au moins une question");
    }

    // RG-QUIZ-002 : chaque question doit avoir une bonne réponse
    for (const q of dto.questions) {
      if (!q.question || q.question.trim().length < 3) {
        throw new Error("Chaque question doit contenir au moins 3 caractères");
      }
      if (!q.reponseCorrecte || String(q.reponseCorrecte).trim().length === 0) {
        throw new Error("Chaque question doit avoir une bonne réponse");
      }
      if ((q.points ?? 1) <= 0) {
        throw new Error("Les points d'une question doivent être positifs");
      }
    }

    const quiz = Quiz.create({
      moduleId: dto.moduleId,
      titre: dto.titre,
      titreMg: dto.titreMg?.trim() || dto.titre.trim(),
      type: dto.type,
      dureeMinute: dto.dureeMinute,
      seuilReussite: dto.seuilReussite,
    });

    const saved = await this.quizGateway.save(
      quiz,
      dto.questions.map((q, index) => ({
        question: q.question.trim(),
        questionMg: q.questionMg?.trim() || q.question.trim(),
        type: q.type ?? "QCM",
        options: q.options ?? [],
        reponseCorrecte: String(q.reponseCorrecte).trim(),
        points: q.points ?? 1,
        ordre: q.ordre ?? index + 1,
      }))
    );

    return saved.toPublic(true);
  }
}
