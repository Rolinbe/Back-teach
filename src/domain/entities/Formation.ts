// import { FormationStatus, Volet } from "../../shared/constant";


// export class Formation {

//     private constructor(
//         public readonly id: string,
//         public title: string,
//         public description: string,

//         public volet: Volet,
//         public content: string | null,
//         public module: string |null,
//         public status: FormationStatus,
//         public createdBy: string,

//         public maxParticipants: number | null,

//         public createdAt: Date
//     ) {}

//     public static create(input: {
//         id: string;
//         title: string;
//         description: string;
//         volet: Volet;
//         content: string;
//         module:string;
//         createdBy: string;
//         maxParticipants?: number;
//     }) {

//         if (input.title.trim().length < 3) {
//             throw new Error("Title too short");
//         }

//         return new Formation(
//             input.id,
//             input.title,
//             input.description,
//             input.volet,
//             input.content,
//             input.module,
//             "BROUILLON",
//             input.createdBy,
//             input.maxParticipants ?? null,
//             new Date()
//         );
//     }

//     public publish() {
//         if (this.status !== "BROUILLON") {
//             throw new Error("Only draft can be published");
//         }

//         this.status = "PUBLIE";
//     }

//     public canBeAccessedBy(userVolet: Volet): boolean {
//         return this.volet === userVolet;
//     }
// }

// src/domain/entities/Formation.ts
// RG-FO-001 à 013, RG-VO-001, RG-VO-002

import crypto from 'crypto';
import type {
  Volet, FormationStatus, FormationNiveau
} from '../../shared/constant';
import { FORMATION_DUREE_MIN, FORMATION_DUREE_MAX } from '../../shared/constant';


export interface FormationProps {
  id:             string;
  titre:          string;
  description:    string;
  objectifs:      string[];
  volet:          Volet;          // RG-VO-002 : isolation par volet
  niveau:         FormationNiveau;
  statut:         FormationStatus; // RG-FO-006
  dureeEstimee:   number;          // minutes — RG-FO-005
  imageUrl?:      string | null;
  previewUrl?:    string | null;   // RG-FO-012
  createurId:    string | null;
  validateurId:  string | null;
  dateValidation: Date | null;
  totalInscrits:  number;
  noteMoyenne:   number | null;
  createdAt:      Date;
  updatedAt:      Date;
}

export class Formation {
 

  private constructor(private readonly props: FormationProps) {}

  // ─────────────────────────────
  // FACTORY
  // ─────────────────────────────
  public static create(input: {
    titre: string;
    description: string;
    objectifs: string[];
    volet: Volet;
    niveau: FormationNiveau;
    dureeEstimee: number;
    imageUrl?: string | null;
    previewUrl?: string | null;
    createurId?: string | null;
  }): Formation {

    if (input.titre.trim().length < 3) {
      throw new Error("Titre trop court");
    }

    if (
      input.dureeEstimee < FORMATION_DUREE_MIN ||
      input.dureeEstimee > FORMATION_DUREE_MAX
    ) {
      throw new Error(
        `Durée invalide (${FORMATION_DUREE_MIN} - ${FORMATION_DUREE_MAX} min)`
      );
    }

    return new Formation({
      id: crypto.randomUUID(),
      titre: input.titre.trim(),
      description: input.description.trim(),
      objectifs: input.objectifs,
      volet: input.volet,
      niveau: input.niveau,

      statut: "BROUILLON",

      dureeEstimee: input.dureeEstimee,

      imageUrl: input.imageUrl ?? null,
      previewUrl: input.previewUrl ?? null,

      createurId: input.createurId ?? null,
      validateurId: null,
      dateValidation: null,

      totalInscrits: 0,
      noteMoyenne: null,

      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  public static reconstitute(props: FormationProps): Formation {
    return new Formation(props);
  }

 
  get id() { return this.props.id; }
  get titre() { return this.props.titre; }
  get statut() { return this.props.statut; }
  get volet() { return this.props.volet; }
  get niveau() { return this.props.niveau; }
  get objectifs() {return this.props.objectifs}
  get description() {return this.props.description}
  get dureeEstimee() {return this.props.dureeEstimee}
  get imageUrl() {return this.props.imageUrl}
  get previewUrl() {return this.props.previewUrl}
  get createurId() {return this.props.createurId}
  get validateurId() {return this.props.validateurId}
  get dateValidation() {return this.props.dateValidation}
  get totalInscrits() {return this.props.totalInscrits}
  get noteMoyenne() {return this.props.noteMoyenne}
  get createdAt() {return this.props.createdAt}
  get updatedAt() {return this.props.updatedAt}

  // ─────────────────────────────
  // BUSINESS RULES
  // ─────────────────────────────

  estPubliee(): boolean {
    return this.props.statut === "PUBLIE";
  }

  estArchivee(): boolean {
    return this.props.statut === "ARCHIVE";
  }

  appartientAuVolet(volet: Volet): boolean {
    return this.props.volet === volet;
  }

  peutEtreSoumise(): boolean {
    return this.props.statut === "BROUILLON";
  }

  peutEtrePubliee(): boolean {
    return this.props.statut === "EN_REVUE";
  }

  // ─────────────────────────────
  // STATE MACHINE (SAFE TRANSITIONS)
  // ─────────────────────────────

  soumettre(): Formation {

    if (!this.peutEtreSoumise()) {
      throw new Error("Impossible de soumettre");
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "EN_REVUE",
      updatedAt: new Date()
    });
  }

  publier(validateurId: string): Formation {

    if (!this.peutEtrePubliee()) {
      throw new Error("Impossible de publier");
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "PUBLIE",
      validateurId,
      dateValidation: new Date(),
      updatedAt: new Date()
    });
  }

  rejeter(): Formation {

    if (this.props.statut !== "EN_REVUE") {
      throw new Error("Impossible de rejeter");
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "BROUILLON",
      updatedAt: new Date()
    });
  }

  archiver(): Formation {

    if (this.props.statut !== "PUBLIE") {
      throw new Error("Impossible d'archiver");
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "ARCHIVE",
      updatedAt: new Date()
    });
  }

  // ─────────────────────────────
  // METRICS
  // ─────────────────────────────

  getPreviewDuration(): number {
    return Math.max(5, Math.floor(this.props.dureeEstimee * 0.1));
  }

  // ─────────────────────────────
  // OUTPUT DTO
  // ─────────────────────────────

  toPublic() {
    return {
      id: this.props.id,
      titre: this.props.titre,
      description: this.props.description,
      objectifs: this.props.objectifs,
      volet: this.props.volet,
      niveau: this.props.niveau,
      statut: this.props.statut,
      dureeEstimee: this.props.dureeEstimee,
      imageUrl: this.props.imageUrl,
      previewUrl: this.props.previewUrl,
      totalInscrits: this.props.totalInscrits,
      noteMoyenne: this.props.noteMoyenne,
      createdAt: this.props.createdAt
    };
  }

  toResume() {
    return {
      id: this.props.id,
      titre: this.props.titre,
      volet: this.props.volet,
      niveau: this.props.niveau,
      dureeEstimee: this.props.dureeEstimee
    };
  }


 public update(props: Partial<{
  titre: string;
  description: string;
  objectifs: string[];
  volet: Volet;
  niveau: FormationNiveau;
  dureeEstimee: number;
  imageUrl: string | null;
  previewUrl: string | null;
}>): Formation {

  return Formation.reconstitute({
    id: this.props.id,

    titre: props.titre ?? this.props.titre,
    description: props.description ?? this.props.description,
    objectifs: props.objectifs ?? this.props.objectifs,

    volet: props.volet ?? this.props.volet,
    niveau: props.niveau ?? this.props.niveau,

    statut: this.props.statut,

    dureeEstimee: props.dureeEstimee ?? this.props.dureeEstimee,

    imageUrl:
      props.imageUrl !== undefined
        ? props.imageUrl
        : this.props.imageUrl ?? null,

    previewUrl:
      props.previewUrl !== undefined
        ? props.previewUrl
        : this.props.previewUrl ?? null,

    createurId: this.props.createurId,
    validateurId: this.props.validateurId,
    dateValidation: this.props.dateValidation,

    totalInscrits: this.props.totalInscrits,
    noteMoyenne: this.props.noteMoyenne,

    createdAt: this.props.createdAt,
    updatedAt: new Date(),
  });
}
}