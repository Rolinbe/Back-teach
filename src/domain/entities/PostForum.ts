// src/domain/entities/PostForum.ts
import crypto from "crypto";

export interface ForumReplyProps {
  id: string;
  postId: string;
  auteurId: string;
  contenu: string;
  likes: number;
  signale: boolean;
  modere: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PostForumProps {
  id: string;
  auteurId: string;
  titre: string;
  contenu: string;
  tags: string[];
  likes: number;
  signale: boolean;
  modere: boolean;
  auteur?: {
    id: string;
    prenom: string;
    nom: string;
    pseudo?: string | null;
  } | null;
  replies?: ForumReplyProps[];
  nbReplies?: number;
  createdAt: Date;
  updatedAt: Date;
}

export class PostForum {
  private constructor(private readonly props: PostForumProps) {}

  public static create(input: {
    auteurId: string;
    titre: string;
    contenu: string;
    tags?: string[];
  }): PostForum {
    if (!input.auteurId) {
      throw new Error("L'auteur du post est requis");
    }
    if (!input.titre || input.titre.trim().length < 3) {
      throw new Error("Le titre du post doit contenir au moins 3 caractères");
    }
    if (!input.contenu || input.contenu.trim().length < 5) {
      throw new Error("Le contenu du post doit contenir au moins 5 caractères");
    }

    return new PostForum({
      id: crypto.randomUUID(),
      auteurId: input.auteurId,
      titre: input.titre.trim(),
      contenu: input.contenu.trim(),
      tags: (input.tags ?? []).slice(0, 10),
      likes: 0,
      signale: false,
      modere: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  public static reconstitute(props: PostForumProps): PostForum {
    return new PostForum(props);
  }

  get id() { return this.props.id; }
  get auteurId() { return this.props.auteurId; }
  get titre() { return this.props.titre; }
  get contenu() { return this.props.contenu; }
  get tags() { return this.props.tags; }
  get likes() { return this.props.likes; }
  get signale() { return this.props.signale; }
  get modere() { return this.props.modere; }
  get replies() { return this.props.replies ?? []; }
  get nbReplies() { return this.props.nbReplies ?? this.props.replies?.length ?? 0; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  public toPublic() {
    return {
      id: this.props.id,
      auteurId: this.props.auteurId,
      titre: this.props.titre,
      contenu: this.props.modere ? "[Contenu modéré]" : this.props.contenu,
      tags: this.props.tags,
      likes: this.props.likes,
      signale: this.props.signale,
      modere: this.props.modere,
      nbReplies: this.nbReplies,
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
