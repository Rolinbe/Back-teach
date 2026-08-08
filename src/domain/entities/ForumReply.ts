// src/domain/entities/ForumReply.ts
import crypto from "crypto";

export interface ForumReplyProps {
  id: string;
  postId: string;
  auteurId: string;
  contenu: string;
  likes: number;
  signale: boolean;
  modere: boolean;
  auteur?: {
    id: string;
    prenom: string;
    nom: string;
    pseudo?: string | null;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

export class ForumReply {
  private constructor(private readonly props: ForumReplyProps) {}

  public static create(input: {
    postId: string;
    auteurId: string;
    contenu: string;
  }): ForumReply {
    if (!input.postId) {
      throw new Error("Le post est requis");
    }
    if (!input.auteurId) {
      throw new Error("L'auteur de la réponse est requis");
    }
    if (!input.contenu || input.contenu.trim().length < 2) {
      throw new Error("Le contenu de la réponse doit contenir au moins 2 caractères");
    }

    return new ForumReply({
      id: crypto.randomUUID(),
      postId: input.postId,
      auteurId: input.auteurId,
      contenu: input.contenu.trim(),
      likes: 0,
      signale: false,
      modere: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  public static reconstitute(props: ForumReplyProps): ForumReply {
    return new ForumReply(props);
  }

  get id() { return this.props.id; }
  get postId() { return this.props.postId; }
  get auteurId() { return this.props.auteurId; }
  get contenu() { return this.props.contenu; }
  get likes() { return this.props.likes; }
  get signale() { return this.props.signale; }
  get modere() { return this.props.modere; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  public toPublic() {
    return {
      id: this.props.id,
      postId: this.props.postId,
      auteurId: this.props.auteurId,
      contenu: this.props.modere ? "[Réponse modérée]" : this.props.contenu,
      likes: this.props.likes,
      signale: this.props.signale,
      modere: this.props.modere,
      auteur: this.props.auteur
        ? {
            id: this.props.auteur.id,
            prenom: this.props.auteur.prenom,
            nom: this.props.auteur.nom,
            pseudo: this.props.auteur.pseudo,
          }
        : undefined,
      createdAt: this.props.createdAt,
    };
  }
}
