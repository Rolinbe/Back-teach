// src/domain/gateways/quiz.gateway.ts
import { Quiz } from "../entities/Quiz.js";
import { QuizAttempt } from "../entities/QuizAttempt.js";

export interface QuizQuestionInput {
  question: string;
  questionMg?: string | null | undefined;
  type: "QCM" | "VRAI_FAUX" | "TEXTE_LIBRE";
  options: any[];
  reponseCorrecte: string;
  points: number;
  ordre: number;
}

export interface QuizGateway {
  save(quiz: Quiz, questions: QuizQuestionInput[]): Promise<Quiz>;
  findById(id: string): Promise<Quiz | null>;
  findByModule(moduleId: string): Promise<Quiz[]>;
  saveAttempt(attempt: QuizAttempt): Promise<QuizAttempt>;
  historyForUser(quizId: string, userId: string): Promise<QuizAttempt[]>;
  countAttempts(quizId: string, userId: string): Promise<number>;
}
