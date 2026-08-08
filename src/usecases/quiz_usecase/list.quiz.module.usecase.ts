// src/usecases/quiz_usecase/list.quiz.module.usecase.ts

import type { QuizGateway } from "../../domain/gateways/quiz.gateway.js";

export class ListQuizByModuleUseCase {
  private constructor(private readonly quizGateway: QuizGateway) {}

  public static create(quizGateway: QuizGateway): ListQuizByModuleUseCase {
    return new ListQuizByModuleUseCase(quizGateway);
  }

  public async execute(moduleId: string) {
    if (!moduleId) {
      throw new Error("Le module est requis");
    }
    const quizzes = await this.quizGateway.findByModule(moduleId);
    return quizzes.map((q) => q.toPublic(false));
  }
}
