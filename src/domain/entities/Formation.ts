// src/domain/entities/formation.entity.ts (version complète)

import crypto from "crypto";
import type {
  Volet,
  FormationStatus,
  FormationNiveau,
} from "../../shared/constant";
import {
  FORMATION_DUREE_MIN,
  FORMATION_DUREE_MAX,
  FORMATION_MIN_MODULES,
} from "../../shared/constant";

export interface FormationProps {
  id: string;
  titre: string;
  description: string;
  objectifs: string[];
  volet: Volet;
  niveau: FormationNiveau;
  statut: FormationStatus;
  dureeEstimee: number;
  imageUrl?: string | null;
  previewUrl?: string | null;
  createurId: string | null;
  validateurId: string | null;
  dateValidation: Date | null;
  totalInscrits: number;
  noteMoyenne: number | null;
  nombreModules: number; // ← Ajouté
  createdAt: Date;
  updatedAt: Date;
}

export class Formation {
  private constructor(private readonly props: FormationProps) {}

  // ─────────────────────────────────────────────
  // FACTORY (CREATE)
  // ─────────────────────────────────────────────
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
    // RG-FO-001 : Titre valide
    if (input.titre.trim().length < 3) {
      throw new Error("Le titre doit contenir au moins 3 caractères");
    }

    // RG-FO-002 : Description valide
    if (input.description.trim().length < 10) {
      throw new Error("La description doit contenir au moins 10 caractères");
    }

    // RG-FO-003 : Objectifs valides
    if (!input.objectifs || input.objectifs.length === 0) {
      throw new Error("Au moins un objectif est requis");
    }

    // RG-FO-004 : Durée valide
    if (
      input.dureeEstimee < FORMATION_DUREE_MIN ||
      input.dureeEstimee > FORMATION_DUREE_MAX
    ) {
      throw new Error(
        `La durée doit être comprise entre ${FORMATION_DUREE_MIN} et ${FORMATION_DUREE_MAX} minutes`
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
      nombreModules: 0, // Initialisé à 0
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // ─────────────────────────────────────────────
  // RECONSTITUTION
  // ─────────────────────────────────────────────
  public static reconstitute(props: FormationProps): Formation {
    return new Formation(props);
  }

  // ─────────────────────────────────────────────
  // GETTERS
  // ─────────────────────────────────────────────
  get id() { return this.props.id; }
  get titre() { return this.props.titre; }
  get statut() { return this.props.statut; }
  get volet() { return this.props.volet; }
  get niveau() { return this.props.niveau; }
  get objectifs() { return this.props.objectifs; }
  get description() { return this.props.description; }
  get dureeEstimee() { return this.props.dureeEstimee; }
  get imageUrl() { return this.props.imageUrl; }
  get previewUrl() { return this.props.previewUrl; }
  get createurId() { return this.props.createurId; }
  get validateurId() { return this.props.validateurId; }
  get dateValidation() { return this.props.dateValidation; }
  get totalInscrits() { return this.props.totalInscrits; }
  get noteMoyenne() { return this.props.noteMoyenne; }
  get nombreModules() { return this.props.nombreModules; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  // ─────────────────────────────────────────────
  // STATE METHODS
  // ─────────────────────────────────────────────
  public estPubliee(): boolean {
    return this.props.statut === "PUBLIE";
  }

  public estArchivee(): boolean {
    return this.props.statut === "ARCHIVE";
  }

  public appartientAuVolet(volet: Volet): boolean {
    return this.props.volet === volet;
  }

  public peutEtreSoumise(): boolean {
    return this.props.statut === "BROUILLON";
  }

  public peutEtrePubliee(): boolean {
    return this.props.statut === "EN_REVUE";
  }

  /**
   * RG-FO-005 : Vérifie si la formation peut être soumise (au moins 3 modules)
   */
  public peutEtreSoumiseAvecModules(): boolean {
    return this.props.nombreModules >= FORMATION_MIN_MODULES;
  }

  // ─────────────────────────────────────────────
  // STATE MACHINE
  // ─────────────────────────────────────────────
  public soumettre(): Formation {
    if (!this.peutEtreSoumise()) {
      throw new Error("Seul un brouillon peut être soumis");
    }

    if (!this.peutEtreSoumiseAvecModules()) {
      throw new Error(
        `Une formation doit contenir au moins ${FORMATION_MIN_MODULES} modules avant soumission`
      );
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "EN_REVUE",
      updatedAt: new Date(),
    });
  }

  public publier(validateurId: string): Formation {
    if (!this.peutEtrePubliee()) {
      throw new Error("Seule une formation en révision peut être publiée");
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "PUBLIE",
      validateurId,
      dateValidation: new Date(),
      updatedAt: new Date(),
    });
  }

  public rejeter(): Formation {
    if (this.props.statut !== "EN_REVUE") {
      throw new Error("Seule une formation en révision peut être rejetée");
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "BROUILLON",
      updatedAt: new Date(),
    });
  }

  public archiver(): Formation {
    if (this.props.statut !== "PUBLIE") {
      throw new Error("Seule une formation publiée peut être archivée");
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "ARCHIVE",
      updatedAt: new Date(),
    });
  }

  public mettreEnMaintenance(): Formation {
    if (this.props.statut !== "PUBLIE") {
      throw new Error("Seule une formation publiée peut être en maintenance");
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "EN_MAINTENANCE",
      updatedAt: new Date(),
    });
  }

  /**
   * RG-FO-006 : Met à jour le nombre de modules
   */
  public mettreAJourNombreModules(nouveauNombre: number): Formation {
    if (nouveauNombre < 0) {
      throw new Error("Le nombre de modules ne peut pas être négatif");
    }

    return Formation.reconstitute({
      ...this.props,
      nombreModules: nouveauNombre,
      updatedAt: new Date(),
    });
  }

  // ─────────────────────────────────────────────
  // METRICS
  // ─────────────────────────────────────────────
  public getPreviewDuration(): number {
    return Math.max(5, Math.floor(this.props.dureeEstimee * 0.1));
  }

  // ─────────────────────────────────────────────
  // UPDATE
  // ─────────────────────────────────────────────
  public update(
    props: Partial<{
      titre: string;
      description: string;
      objectifs: string[];
      volet: Volet;
      niveau: FormationNiveau;
      dureeEstimee: number;
      imageUrl: string | null;
      previewUrl: string | null;
    }>
  ): Formation {
    if (props.titre && props.titre.trim().length < 3) {
      throw new Error("Le titre doit contenir au moins 3 caractères");
    }

    if (props.description && props.description.trim().length < 10) {
      throw new Error("La description doit contenir au moins 10 caractères");
    }

    if (props.dureeEstimee) {
      if (
        props.dureeEstimee < FORMATION_DUREE_MIN ||
        props.dureeEstimee > FORMATION_DUREE_MAX
      ) {
        throw new Error(`Durée invalide (${FORMATION_DUREE_MIN} - ${FORMATION_DUREE_MAX} min)`);
      }
    }

    return Formation.reconstitute({
      id: this.props.id,
      titre: props.titre ?? this.props.titre,
      description: props.description ?? this.props.description,
      objectifs: props.objectifs ?? this.props.objectifs,
      volet: props.volet ?? this.props.volet,
      niveau: props.niveau ?? this.props.niveau,
      statut: this.props.statut,
      dureeEstimee: props.dureeEstimee ?? this.props.dureeEstimee,
      imageUrl: props.imageUrl !== undefined ? props.imageUrl : this.props.imageUrl ?? null,
      previewUrl: props.previewUrl !== undefined ? props.previewUrl : this.props.previewUrl ?? null,
      createurId: this.props.createurId,
      validateurId: this.props.validateurId,
      dateValidation: this.props.dateValidation,
      totalInscrits: this.props.totalInscrits,
      noteMoyenne: this.props.noteMoyenne,
      nombreModules: this.props.nombreModules,
      createdAt: this.props.createdAt,
      updatedAt: new Date(),
    });
  }

  // ─────────────────────────────────────────────
  // SERIALIZATION
  // ─────────────────────────────────────────────
  public toPublic() {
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
      nombreModules: this.props.nombreModules,
      createdAt: this.props.createdAt,
    };
  }

  public toResume() {
    return {
      id: this.props.id,
      titre: this.props.titre,
      volet: this.props.volet,
      niveau: this.props.niveau,
      dureeEstimee: this.props.dureeEstimee,
    };
  }
}