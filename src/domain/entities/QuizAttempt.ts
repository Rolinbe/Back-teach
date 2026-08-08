// src/domain/entities/QuizAttempt.ts
import crypto from "crypto";

export interface QuizAttemptProps {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  maxScore: number;
  pourcentage: number;
  reussi: boolean;
  reponses: Record<string, any>;
  dureeSecondes: number;
  nbTentative: number;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class QuizAttempt {
  private constructor(private readonly props: QuizAttemptProps) {}

  public static create(input: {
    userId: string;
    quizId: string;
    score: number;
    maxScore: number;
    pourcentage: number;
    reussi: boolean;
    reponses: Record<string, any>;
    dureeSecondes: number;
    nbTentative: number;
  }): QuizAttempt {
    return new QuizAttempt({
      id: crypto.randomUUID(),
      userId: input.userId,
      quizId: input.quizId,
      score: input.score,
      maxScore: input.maxScore,
      pourcentage: input.pourcentage,
      reussi: input.reussi,
      reponses: input.reponses,
      dureeSecondes: input.dureeSecondes,
      nbTentative: input.nbTentative,
      date: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  public static reconstitute(props: QuizAttemptProps): QuizAttempt {
    return new QuizAttempt(props);
  }

  get id() { return this.props.id; }
  get userId() { return this.props.userId; }
  get quizId() { return this.props.quizId; }
  get score() { return this.props.score; }
  get maxScore() { return this.props.maxScore; }
  get pourcentage() { return this.props.pourcentage; }
  get reussi() { return this.props.reussi; }
  get reponses() { return this.props.reponses; }
  get dureeSecondes() { return this.props.dureeSecondes; }
  get nbTentative() { return this.props.nbTentative; }
  get date() { return this.props.date; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  public toPublic() {
    return {
      id: this.props.id,
      quizId: this.props.quizId,
      score: this.props.score,
      maxScore: this.props.maxScore,
      pourcentage: this.props.pourcentage,
      reussi: this.props.reussi,
      reponses: this.props.reponses,
      dureeSecondes: this.props.dureeSecondes,
      nbTentative: this.props.nbTentative,
      date: this.props.date,
    };
  }
}
