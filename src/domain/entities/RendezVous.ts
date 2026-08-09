// src/domain/entities/RendezVous.ts
import crypto from "crypto";

export type RdvType = "COACHING" | "MENTORAT" | "SOUTIEN";
export type RdvStatut = "EN_ATTENTE" | "CONFIRME" | "ANNULE" | "TERMINE" | "EXPIRE";

export interface RendezVousProps {
  id: string;
  mentorId: string;
  abonneId: string;
  formationId: string | null;
  dateRdv: Date;
  dureeMinute: number;
  type: RdvType;
  statut: RdvStatut;
  lienVisio: string | null;
  motif: string | null;
  createdAt: Date;
  updatedAt: Date;
  mentorNom?: string | null;
  abonneNom?: string | null;
}

export class RendezVous {
  private constructor(private readonly props: RendezVousProps) {}

  public static create(input: {
    mentorId: string;
    abonneId: string;
    formationId?: string | null | undefined;
    dateRdv: Date;
    dureeMinute?: number | undefined;
    type?: RdvType | undefined;
    motif?: string | null | undefined;
  }): RendezVous {
    if (!input.mentorId || !input.abonneId) {
      throw new Error("Le mentor et l'abonné sont requis");
    }
    const dateRdv = new Date(input.dateRdv);
    if (isNaN(dateRdv.getTime())) {
      throw new Error("La date du rendez-vous est invalide");
    }
    if (dateRdv.getTime() <= Date.now()) {
      throw new Error("Le rendez-vous doit être planifié dans le futur");
    }
    const duree = input.dureeMinute ?? 30;
    if (duree <= 0 || duree > 180) {
      throw new Error("La durée du rendez-vous doit être entre 1 et 180 minutes");
    }

    return new RendezVous({
      id: crypto.randomUUID(),
      mentorId: input.mentorId,
      abonneId: input.abonneId,
      formationId: input.formationId ?? null,
      dateRdv,
      dureeMinute: duree,
      type: input.type ?? "COACHING",
      statut: "EN_ATTENTE",
      lienVisio: null,
      motif: input.motif?.trim() || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  public static reconstitute(props: RendezVousProps): RendezVous {
    return new RendezVous(props);
  }

  get id() { return this.props.id; }
  get mentorId() { return this.props.mentorId; }
  get abonneId() { return this.props.abonneId; }
  get formationId() { return this.props.formationId; }
  get dateRdv() { return this.props.dateRdv; }
  get dureeMinute() { return this.props.dureeMinute; }
  get type() { return this.props.type; }
  get statut() { return this.props.statut; }
  get lienVisio() { return this.props.lienVisio; }
  get motif() { return this.props.motif; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  public changerStatut(statut: RdvStatut) {
    return new RendezVous({ ...this.props, statut });
  }

  public genererLienVisio(): RendezVous {
    if (this.props.lienVisio) {
      return this;
    }
    const nomSalle = `Teach-${this.props.type}-${this.props.id.slice(0, 8)}`;
    return new RendezVous({
      ...this.props,
      lienVisio: `https://meet.jit.si/${nomSalle}`,
      updatedAt: new Date(),
    });
  }

  public toPublic() {
    return {
      id: this.props.id,
      mentorId: this.props.mentorId,
      abonneId: this.props.abonneId,
      mentorNom: this.props.mentorNom ?? null,
      abonneNom: this.props.abonneNom ?? null,
      formationId: this.props.formationId,
      dateRdv: this.props.dateRdv,
      dureeMinute: this.props.dureeMinute,
      type: this.props.type,
      statut: this.props.statut,
      lienVisio: this.props.lienVisio,
      motif: this.props.motif,
      createdAt: this.props.createdAt,
    };
  }
}
