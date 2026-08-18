// src/domain/entities/Consigne.ts
import crypto from "crypto";

export type ConsigneType = "CONSIGNE" | "SESSION" | "RDV";

export interface ConsigneProps {
  id: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  date: Date;
  type: ConsigneType;
  mentorId: string;
  apprenantId: string | null;
  formationId: string | null;
  mentor?: { prenom: string; nom: string } | null;
  apprenant?: { prenom: string; nom: string } | null;
  formation?: { titre: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Consigne {
  private constructor(private readonly props: ConsigneProps) {}

  // ─────────────────────────────────────────────
  // FACTORY (CREATE)
  // ─────────────────────────────────────────────
  public static create(input: {
    titre: string;
    titreMg?: string | null | undefined;
    description?: string | null | undefined;
    descriptionMg?: string | null | undefined;
    date: Date;
    type?: ConsigneType | undefined;
    mentorId: string;
    apprenantId?: string | null | undefined;
    formationId?: string | null | undefined;
  }): Consigne {
    // RG-CNS-001 : Titre valide
    if (!input.titre || input.titre.trim().length < 2) {
      throw new Error("Le titre de la consigne doit contenir au moins 2 caractères");
    }

    // RG-CNS-002 : Date valide
    const date = new Date(input.date);
    if (isNaN(date.getTime())) {
      throw new Error("La date de la consigne est invalide");
    }

    return new Consigne({
      id: crypto.randomUUID(),
      titre: input.titre.trim(),
      titreMg: input.titreMg?.trim() || input.titre.trim(),
      description: input.description?.trim() || null,
      descriptionMg: input.descriptionMg?.trim() || input.description?.trim() || input.titre.trim(),
      date,
      type: input.type ?? "CONSIGNE",
      mentorId: input.mentorId,
      apprenantId: input.apprenantId ?? null,
      formationId: input.formationId ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // ─────────────────────────────────────────────
  // RECONSTITUTION
  // ─────────────────────────────────────────────
  public static reconstitute(props: ConsigneProps): Consigne {
    return new Consigne(props);
  }

  // ─────────────────────────────────────────────
  // GETTERS
  // ─────────────────────────────────────────────
  get id() { return this.props.id; }
  get titre() { return this.props.titre; }
  get titreMg() { return this.props.titreMg; }
  get description() { return this.props.description; }
  get descriptionMg() { return this.props.descriptionMg; }
  get date() { return this.props.date; }
  get type() { return this.props.type; }
  get mentorId() { return this.props.mentorId; }
  get apprenantId() { return this.props.apprenantId; }
  get formationId() { return this.props.formationId; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  // ─────────────────────────────────────────────
  // SERIALIZATION
  // ─────────────────────────────────────────────
  public toPublic() {
    return {
      id: this.props.id,
      titre: this.props.titre,
      titreMg: this.props.titreMg,
      description: this.props.description,
      descriptionMg: this.props.descriptionMg,
      date: this.props.date,
      type: this.props.type,
      mentorId: this.props.mentorId,
      apprenantId: this.props.apprenantId,
      formationId: this.props.formationId,
      mentorNom: this.props.mentor ? `${this.props.mentor.prenom} ${this.props.mentor.nom}` : null,
      apprenantNom: this.props.apprenant ? `${this.props.apprenant.prenom} ${this.props.apprenant.nom}` : null,
      formationTitre: this.props.formation?.titre ?? null,
      createdAt: this.props.createdAt,
    };
  }
}
