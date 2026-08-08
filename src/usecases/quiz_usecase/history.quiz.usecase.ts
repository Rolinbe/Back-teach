// src/usecases/quiz_usecase/history.quiz.usecase.ts

import type { QuizGateway } from "../../domain/gateways/quiz.gateway.js";

export class HistoryQuizUseCase {
  private constructor(private readonly quizGateway: QuizGateway) {}

  public static create(quizGateway: QuizGateway): HistoryQuizUseCase {
    return new HistoryQuizUseCase(quizGateway);
  }

  public async execute(quizId: string, userId: string) {
    const attempts = await this.quizGateway.historyForUser(quizId, userId);
    return attempts.map((a) => a.toPublic());
  }
}
