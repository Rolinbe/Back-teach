// src/domain/entities/formation.entity.ts (version complète avec RECTIFIE)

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
  FORMATION_STATUS_TRANSITIONS
  
} from "../../shared/constant";

export interface FormationProps {
  id: string;
  titre: string;
  titreMg: string | null;
  description: string;
  descriptionMg: string | null;
  objectifs: string[];
  volet: Volet;
  niveau: FormationNiveau;
  statut: FormationStatus;
  dureeEstimee: number;
  imageUrl?: string | null | undefined;
  previewUrl?: string | null | undefined;
  createurId: string | null;
  validateurId: string | null;
  dateValidation: Date | null;
  totalInscrits: number;
  noteMoyenne: number | null;
  nombreModules: number;
  rectificationReason?: string | null | undefined;  // ✅ AJOUTÉ
  archiveReason?: string | null | undefined;
  rejectionComment?:  string | null
  publishedAt?:   Date |null;         // ← AJOUTER (optionnel)
  submittedAt?:   Date | null;       // ✅ AJOUTÉ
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
    titreMg?: string | null;
    description: string;
    descriptionMg?: string | null;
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
      titreMg: input.titreMg?.trim() || input.titre.trim(),
      description: input.description.trim(),
      descriptionMg: input.descriptionMg?.trim() || input.description.trim(),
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
      nombreModules: 0,
      rectificationReason: null,
      archiveReason: null,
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
  get titreMg() { return this.props.titreMg; }
  get descriptionMg() { return this.props.descriptionMg; }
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
  get rectificationReason() { return this.props.rectificationReason; }
  get archiveReason() { return this.props.archiveReason; }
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

  public estEnRevue(): boolean {
    return this.props.statut === "EN_REVUE";
  }

  public estEnRectification(): boolean {
    return this.props.statut === "RECTIFIE";
  }

  public appartientAuVolet(volet: Volet): boolean {
    return this.props.volet === volet;
  }

  public peutEtreSoumise(): boolean {
    return this.props.statut === "BROUILLON" || this.props.statut === "RECTIFIE";
  }

  public peutEtrePubliee(): boolean {
    return this.props.statut === "EN_REVUE";
  }

  public peutEtreRectifiee(): boolean {
    return this.props.statut === "EN_REVUE";
  }

  /**
   * RG-FO-005 : Vérifie si la formation peut être soumise (au moins 3 modules)
   */
  public peutEtreSoumiseAvecModules(): boolean {
    return this.props.nombreModules >= FORMATION_MIN_MODULES;
  }

  /**
   * RG-FO-006 : Vérifie si une transition est autorisée
   */
  private transitionAutorisee(nouveauStatut: FormationStatus): boolean {
    const transitions = FORMATION_STATUS_TRANSITIONS[this.props.statut];
    return transitions?.includes(nouveauStatut) || false;
  }

  // ─────────────────────────────────────────────
  // STATE MACHINE COMPLÈTE
  // ─────────────────────────────────────────────

  /**
   * RG-FO-007 : Soumet la formation pour validation
   */

  public soumettre(): Formation {
    if (!this.peutEtreSoumise()) {
      throw new Error(`Seul un brouillon ou une formation rectifiée peut être soumis. Statut actuel : ${this.props.statut}`);
    }

    if (!this.peutEtreSoumiseAvecModules()) {
      throw new Error(
        `Une formation doit contenir au moins ${FORMATION_MIN_MODULES} modules avant soumission. Actuellement : ${this.props.nombreModules} modules`
      );
    }

    if (!this.transitionAutorisee("EN_REVUE")) {
      throw new Error(`Transition non autorisée : ${this.props.statut} → EN_REVUE`);
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "EN_REVUE",
      updatedAt: new Date(),
    });
  }

  /**
   * RG-FO-008 : Demande des rectifications
   */
  public demanderRectification(raison: string): Formation {
    if (!this.peutEtreRectifiee()) {
      throw new Error(`Seule une formation en révision peut être rectifiée. Statut actuel : ${this.props.statut}`);
    }

    if (!raison || raison.trim().length < 10) {
      throw new Error("La raison de la rectification doit contenir au moins 10 caractères");
    }

    if (!this.transitionAutorisee("RECTIFIE")) {
      throw new Error(`Transition non autorisée : ${this.props.statut} → RECTIFIE`);
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "RECTIFIE",
      rectificationReason: raison.trim(),
      updatedAt: new Date(),
    });
  }

  /**
   * RG-FO-009 : Publie la formation
   */
  public publier(validateurId: string): Formation {
    if (!this.peutEtrePubliee()) {
      throw new Error(`Seule une formation en révision peut être publiée. Statut actuel : ${this.props.statut}`);
    }

    if (!validateurId || validateurId.trim().length === 0) {
      throw new Error("L'ID du validateur est requis");
    }

    if (!this.transitionAutorisee("PUBLIE")) {
      throw new Error(`Transition non autorisée : ${this.props.statut} → PUBLIE`);
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "PUBLIE",
      validateurId,
      dateValidation: new Date(),
      rectificationReason: null,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-FO-010 : Rejette la formation (retour en brouillon)
   */
  public rejeter(raison: string): Formation {
    if (this.props.statut !== "EN_REVUE" && this.props.statut !== "RECTIFIE") {
      throw new Error(`Seule une formation en révision ou rectification peut être rejetée. Statut actuel : ${this.props.statut}`);
    }

    if (!raison || raison.trim().length < 10) {
      throw new Error("La raison du rejet doit contenir au moins 10 caractères");
    }

    if (!this.transitionAutorisee("BROUILLON")) {
      throw new Error(`Transition non autorisée : ${this.props.statut} → BROUILLON`);
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "BROUILLON",
      rectificationReason: null,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-FO-011 : Archive la formation
   */
  public archiver(raison: string): Formation {
    if (this.props.statut === "ARCHIVE") {
      throw new Error("La formation est déjà archivée");
    }

    if (!raison || raison.trim().length < 10) {
      throw new Error("La raison de l'archivage doit contenir au moins 10 caractères");
    }

    if (!this.transitionAutorisee("ARCHIVE")) {
      throw new Error(`Transition non autorisée : ${this.props.statut} → ARCHIVE`);
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "ARCHIVE",
      archiveReason: raison.trim(),
      updatedAt: new Date(),
    });
  }

  /**
   * RG-FO-012 : Restaure une formation archivée
   */
  public restaurer(): Formation {
    if (this.props.statut !== "ARCHIVE") {
      throw new Error(`Seule une formation archivée peut être restaurée. Statut actuel : ${this.props.statut}`);
    }

    if (!this.transitionAutorisee("BROUILLON")) {
      throw new Error(`Transition non autorisée : ${this.props.statut} → BROUILLON`);
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "BROUILLON",
      archiveReason: null,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-FO-013 : Met en maintenance
   */
  public mettreEnMaintenance(): Formation {
    if (this.props.statut !== "PUBLIE") {
      throw new Error(`Seule une formation publiée peut être mise en maintenance. Statut actuel : ${this.props.statut}`);
    }

    if (!this.transitionAutorisee("EN_MAINTENANCE")) {
      throw new Error(`Transition non autorisée : ${this.props.statut} → EN_MAINTENANCE`);
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "EN_MAINTENANCE",
      updatedAt: new Date(),
    });
  }

  /**
   * RG-FO-014 : Réactive une formation en maintenance
   */
  public reactiver(): Formation {
    if (this.props.statut !== "EN_MAINTENANCE") {
      throw new Error(`Seule une formation en maintenance peut être réactivée. Statut actuel : ${this.props.statut}`);
    }

    if (!this.transitionAutorisee("PUBLIE")) {
      throw new Error(`Transition non autorisée : ${this.props.statut} → PUBLIE`);
    }

    return Formation.reconstitute({
      ...this.props,
      statut: "PUBLIE",
      updatedAt: new Date(),
    });
  }

  /**
   * RG-FO-015 : Met à jour le nombre de modules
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
  // VALIDATION MESSAGES
  // ─────────────────────────────────────────────

  /**
   * RG-FO-016 : Récupère le message de validation requis
   */
  public getValidationRequirements(): string[] {
    const requirements: string[] = [];
    
    if (this.props.nombreModules < FORMATION_MIN_MODULES) {
      requirements.push(`Ajouter ${FORMATION_MIN_MODULES - this.props.nombreModules} module(s)`);
    }
    
    if (!this.props.titre || this.props.titre.length < 3) {
      requirements.push("Titre valide (minimum 3 caractères)");
    }
    
    if (!this.props.description || this.props.description.length < 10) {
      requirements.push("Description valide (minimum 10 caractères)");
    }
    
    if (!this.props.objectifs || this.props.objectifs.length === 0) {
      requirements.push("Au moins un objectif pédagogique");
    }
    
    return requirements;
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
      titreMg: string | null;
      description: string;
      descriptionMg: string | null;
      objectifs: string[];
      volet: Volet;
      niveau: FormationNiveau;
      dureeEstimee: number;
      imageUrl: string | null;
      previewUrl: string | null;
      nombreModules: string | null;
      rectificationReason: string | null
    }>
  ): Formation {
    if (props.titre !== undefined && props.titre.trim().length < 3) {
      throw new Error("Le titre doit contenir au moins 3 caractères");
    }

    if (props.description !== undefined && props.description.trim().length < 10) {
      throw new Error("La description doit contenir au moins 10 caractères");
    }

    if (props.dureeEstimee !== undefined) {
      if (
        props.dureeEstimee < FORMATION_DUREE_MIN ||
        props.dureeEstimee > FORMATION_DUREE_MAX
      ) {
        throw new Error(`Durée invalide (${FORMATION_DUREE_MIN} - ${FORMATION_DUREE_MAX} min)`);
      }
    }

    // Une fois publiée, seule la durée peut être modifiée
    if (this.props.statut === "PUBLIE" || this.props.statut === "EN_MAINTENANCE") {
      if (props.titre !== undefined || props.description !== undefined || props.objectifs !== undefined) {
        throw new Error("Une formation publiée ne peut plus modifier son titre, sa description ou ses objectifs");
      }
    }

    return Formation.reconstitute({
      id: this.props.id,
      titre: props.titre ?? this.props.titre,
      titreMg: props.titreMg !== undefined ? props.titreMg?.trim() ?? null : this.props.titreMg,
      description: props.description ?? this.props.description,
      descriptionMg: props.descriptionMg !== undefined ? props.descriptionMg?.trim() ?? null : this.props.descriptionMg,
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
      rectificationReason: this.props.rectificationReason,
      archiveReason: this.props.archiveReason,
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
      titreMg: this.props.titreMg,
      description: this.props.description,
      descriptionMg: this.props.descriptionMg,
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
      rectificationReason: this.props.rectificationReason,
      archiveReason: this.props.archiveReason,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt
    };
  }

  public toResume() {
    return {
      id: this.props.id,
      titre: this.props.titre,
      titreMg: this.props.titreMg,
      volet: this.props.volet,
      niveau: this.props.niveau,
      dureeEstimee: this.props.dureeEstimee,
      statut: this.props.statut,
    };
  }
}