// src/domain/entities/Quiz.ts
import crypto from "crypto";

export type QuizType = "QCM" | "VRAI_FAUX" | "TEXTE_LIBRE";

export interface QuizQuestionProps {
  id: string;
  quizId: string;
  question: string;
  questionMg: string | null;
  type: QuizType;
  options: any[];
  reponseCorrecte: string;
  points: number;
  ordre: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuizProps {
  id: string;
  moduleId: string;
  titre: string;
  titreMg: string | null;
  type: QuizType;
  dureeMinute: number;
  seuilReussite: number;
  actif: boolean;
  questions?: QuizQuestionProps[];
  nbTentatives?: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Quiz {
  private constructor(private readonly props: QuizProps) {}

  public static create(input: {
    moduleId: string;
    titre: string;
    titreMg?: string | null | undefined;
    type?: QuizType | undefined;
    dureeMinute?: number | undefined;
    seuilReussite?: number | undefined;
  }): Quiz {
    if (!input.moduleId) {
      throw new Error("Le module est requis");
    }
    if (!input.titre || input.titre.trim().length < 3) {
      throw new Error("Le titre du quiz doit contenir au moins 3 caractères");
    }
    const seuil = input.seuilReussite ?? 70;
    if (seuil < 0 || seuil > 100) {
      throw new Error("Le seuil de réussite doit être entre 0 et 100");
    }
    const duree = input.dureeMinute ?? 10;
    if (duree <= 0) {
      throw new Error("La durée du quiz doit être positive");
    }

    return new Quiz({
      id: crypto.randomUUID(),
      moduleId: input.moduleId,
      titre: input.titre.trim(),
      titreMg: input.titreMg?.trim() || input.titre.trim(),
      type: input.type ?? "QCM",
      dureeMinute: duree,
      seuilReussite: seuil,
      actif: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  public static reconstitute(props: QuizProps): Quiz {
    return new Quiz(props);
  }

  get id() { return this.props.id; }
  get moduleId() { return this.props.moduleId; }
  get titre() { return this.props.titre; }
  get titreMg() { return this.props.titreMg; }
  get type() { return this.props.type; }
  get dureeMinute() { return this.props.dureeMinute; }
  get seuilReussite() { return this.props.seuilReussite; }
  get actif() { return this.props.actif; }
  get questions() { return this.props.questions ?? []; }
  get nbTentatives() { return this.props.nbTentatives; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  public toPublic(includeCorrection = false) {
    const questions = this.props.questions?.map((q) => ({
      id: q.id,
      question: q.question,
      questionMg: q.questionMg,
      type: q.type,
      options: q.options,
      points: q.points,
      ordre: q.ordre,
      reponseCorrecte: includeCorrection ? q.reponseCorrecte : undefined,
    }));

    return {
      id: this.props.id,
      moduleId: this.props.moduleId,
      titre: this.props.titre,
      titreMg: this.props.titreMg,
      type: this.props.type,
      dureeMinute: this.props.dureeMinute,
      seuilReussite: this.props.seuilReussite,
      actif: this.props.actif,
      nbTentatives: this.props.nbTentatives,
      questions,
      createdAt: this.props.createdAt,
    };
  }
}
