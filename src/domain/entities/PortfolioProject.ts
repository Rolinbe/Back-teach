// src/domain/entities/PortfolioProject.ts
import crypto from "crypto";

export interface PortfolioProjectProps {
  id: string;
  userId: string;
  titre: string;
  description?: string | null;
  url?: string | null;
  imageUrl?: string | null;
  tags: string[];
  estPublic: boolean;
  auteur?: {
    id: string;
    prenom: string;
    nom: string;
    pseudo?: string | null;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

export class PortfolioProject {
  private constructor(private readonly props: PortfolioProjectProps) {}

  public static create(input: {
    userId: string;
    titre: string;
    description?: string | undefined;
    url?: string | undefined;
    imageUrl?: string | undefined;
    tags?: string[];
    estPublic?: boolean | undefined;
  }): PortfolioProject {
    if (!input.userId) {
      throw new Error("L'utilisateur est requis");
    }
    if (!input.titre || input.titre.trim().length < 3) {
      throw new Error("Le titre du projet doit contenir au moins 3 caractères");
    }

    return new PortfolioProject({
      id: crypto.randomUUID(),
      userId: input.userId,
      titre: input.titre.trim(),
      description: input.description?.trim() || null,
      url: input.url?.trim() || null,
      imageUrl: input.imageUrl?.trim() || null,
      tags: (input.tags ?? []).slice(0, 10),
      estPublic: input.estPublic ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  public static reconstitute(props: PortfolioProjectProps): PortfolioProject {
    return new PortfolioProject(props);
  }

  get id() { return this.props.id; }
  get userId() { return this.props.userId; }
  get titre() { return this.props.titre; }
  get description() { return this.props.description; }
  get url() { return this.props.url; }
  get imageUrl() { return this.props.imageUrl; }
  get tags() { return this.props.tags; }
  get estPublic() { return this.props.estPublic; }
  get auteur() { return this.props.auteur ?? null; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  public toPublic() {
    return {
      id: this.props.id,
      userId: this.props.userId,
      titre: this.props.titre,
      description: this.props.description,
      url: this.props.url,
      imageUrl: this.props.imageUrl,
      tags: this.props.tags,
      estPublic: this.props.estPublic,
      auteur: this.props.auteur
        ? {
            id: this.props.auteur.id,
            prenom: this.props.auteur.prenom,
            nom: this.props.auteur.nom,
            pseudo: this.props.auteur.pseudo,
          }
        : undefined,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
