// src/usecases/quiz_usecase/detail.quiz.usecase.ts

import type { QuizGateway } from "../../domain/gateways/quiz.gateway.js";

export class DetailQuizUseCase {
  private constructor(private readonly quizGateway: QuizGateway) {}

  public static create(quizGateway: QuizGateway): DetailQuizUseCase {
    return new DetailQuizUseCase(quizGateway);
  }

  public async execute(id: string, includeCorrection = false) {
    const quiz = await this.quizGateway.findById(id);
    if (!quiz) {
      throw new Error("Quiz non trouvé");
    }
    return quiz.toPublic(includeCorrection);
  }
}
