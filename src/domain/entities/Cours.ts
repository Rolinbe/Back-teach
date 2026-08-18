import crypto from "crypto";
import { TypeCours } from "../../shared/constant.js";
import { Support } from "./Support.js";

export interface SupportData {
  id: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  type: string;
  urlFichier: string;
  mimeType: string | null;
  tailleMo: number | null;
  dureeSecondes: number | null;
  isStreamable: boolean;
  isOfflineAllowed: boolean;
  accessLevel: string;
}

export interface CoursProps {
  id: string;
  moduleId: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  ordre: number;
  dureeMinutes: number;
  typeCours: TypeCours;
  resume: string | null;
  resumeMg: string | null;
  estGratuit: boolean;
  estDebloque: boolean;
  vueCount: number;
  createdAt: Date;
  updatedAt: Date;
  supports: Support[];  // Tableau de supports (1:N)
}

export class Cours {
  private constructor(private readonly props: CoursProps) {}

  // ─────────────────────────────────────────────
  // FACTORY (CREATE)
  // ─────────────────────────────────────────────
  public static create(input: {
    moduleId: string;
    titre: string;
    titreMg?: string | null | undefined;
    description?: string | null | undefined;
    descriptionMg?: string | null | undefined;
    ordre: number;
    dureeMinutes: number;
    typeCours: TypeCours;
    resume?: string | null | undefined;
    resumeMg?: string | null | undefined;
    estGratuit?: boolean | undefined;
  }): Cours {
    // RG-TC-001 : Titre valide
    if (!input.titre || input.titre.trim().length < 3) {
      throw new Error("Le titre du cours doit contenir au moins 3 caractères");
    }

    // RG-HIER-005 : Ordre valide
    if (input.ordre <= 0) {
      throw new Error("L'ordre du cours doit être supérieur à 0");
    }

    // RG-TC-002 : Durée valide
    if (input.dureeMinutes <= 0) {
      throw new Error("La durée du cours doit être supérieure à 0");
    }

    // RG-TC-003 : Durée maximale (optionnelle)
    if (input.dureeMinutes > 180) {
      throw new Error("Un cours ne peut pas dépasser 180 minutes");
    }

    // RG-TC-004 : Type de cours valide
    const validTypes = ["THEORIQUE", "PRATIQUE", "QUIZ", "PROJET"];
    if (!validTypes.includes(input.typeCours)) {
      throw new Error("Type de cours invalide");
    }

    // ✅ AJOUTER supports: [] (tableau vide)
    return new Cours({
      id: crypto.randomUUID(),
      moduleId: input.moduleId,
      titre: input.titre.trim(),
      titreMg: input.titreMg?.trim() || input.titre.trim(),
      description: input.description?.trim() ?? null,
      descriptionMg: input.descriptionMg?.trim() || input.description?.trim() || input.titre.trim(),
      ordre: input.ordre,
      dureeMinutes: input.dureeMinutes,
      typeCours: input.typeCours,
      resume: input.resume?.trim() ?? null,
      resumeMg: input.resumeMg?.trim() || input.resume?.trim() || null,
      estGratuit: input.estGratuit ?? false,
      estDebloque: false,
      vueCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      supports: [],  // ✅ Initialiser un tableau vide pour supports
    });
  }

  // ─────────────────────────────────────────────
  // RECONSTITUTION (FROM DB)
  // ─────────────────────────────────────────────
  public static reconstitute(props: CoursProps): Cours {
    return new Cours(props);
  }

  // ─────────────────────────────────────────────
  // GETTERS
  // ─────────────────────────────────────────────
  get id() {
    return this.props.id;
  }
  get moduleId() {
    return this.props.moduleId;
  }
  get titre() {
    return this.props.titre;
  }
  get titreMg() {
    return this.props.titreMg;
  }
  get description() {
    return this.props.description;
  }
  get descriptionMg() {
    return this.props.descriptionMg;
  }
  get ordre() {
    return this.props.ordre;
  }
  get dureeMinutes() {
    return this.props.dureeMinutes;
  }
  get typeCours() {
    return this.props.typeCours;
  }
  get resume() {
    return this.props.resume;
  }
  get resumeMg() {
    return this.props.resumeMg;
  }
  get estGratuit() {
    return this.props.estGratuit;
  }
  get estDebloque() {
    return this.props.estDebloque;
  }
  get vueCount() {
    return this.props.vueCount;
  }
  get supports() {
    return this.props.supports;
  }
  get createdAt() {
    return this.props.createdAt;
  }
  get updatedAt() {
    return this.props.updatedAt;
  }

  // ─────────────────────────────────────────────
  // BUSINESS METHODS (RÈGLES MÉTIER)
  // ─────────────────────────────────────────────

  /**
   * RG-PROG-005 : Vérifie si le cours peut être débloqué
   * Un cours est débloqué si :
   * - Il n'a pas de prérequis OU
   * - Le cours précédent (même module, ordre-1) est terminé
   */
  public peutEtreDebloque(coursPrecedentTermine: boolean): boolean {
    if (this.props.ordre === 1) {
      return true; // Premier cours du module, toujours débloqué
    }
    return coursPrecedentTermine;
  }

  /**
   * RG-PROG-001 : Marque le cours comme débloqué
   */
  public debloquer(): Cours {
    if (this.props.estDebloque) {
      throw new Error("Le cours est déjà débloqué");
    }

    return Cours.reconstitute({
      ...this.props,
      estDebloque: true,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-PROG-001 : Incrémente le compteur de vues
   */
  public incrementerVue(): Cours {
    return Cours.reconstitute({
      ...this.props,
      vueCount: this.props.vueCount + 1,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-TC-005 : Vérifie si le cours nécessite un support
   * Les cours de type THEORIQUE et PRATique nécessitent un support
   * Les cours de type QUIZ et PROJET sont gérés différemment
   */
  public necessiteSupport(): boolean {
    return this.props.typeCours === "THEORIQUE" || this.props.typeCours === "PRATIQUE";
  }

  /**
   * RG-TC-006 : Vérifie si le cours est un quiz
   */
  public estUnQuiz(): boolean {
    return this.props.typeCours === "QUIZ";
  }

  /**
   * RG-TC-007 : Vérifie si le cours est un projet
   */
  public estUnProjet(): boolean {
    return this.props.typeCours === "PROJET";
  }

  /**
   * RG-TC-008 : Vérifie si le cours est pratique
   */
  public estPratique(): boolean {
    return this.props.typeCours === "PRATIQUE";
  }

  /**
   * RG-TC-009 : Vérifie si le cours est théorique
   */
  public estTheorique(): boolean {
    return this.props.typeCours === "THEORIQUE";
  }

  // ─────────────────────────────────────────────
  // UPDATE METHODS
  // ─────────────────────────────────────────────

  public update(
    props: Partial<{
      titre: string;
      titreMg: string | null;
      description: string | null;
      descriptionMg: string | null;
      ordre: number;
      dureeMinutes: number;
      typeCours: TypeCours;
      resume: string | null;
      resumeMg: string | null;
      estGratuit: boolean;
    }>
  ): Cours {
    // Validation des règles métier lors de la mise à jour
    if (props.titre && props.titre.trim().length < 3) {
      throw new Error("Le titre du cours doit contenir au moins 3 caractères");
    }

    if (props.ordre && props.ordre <= 0) {
      throw new Error("L'ordre du cours doit être supérieur à 0");
    }

    if (props.dureeMinutes && props.dureeMinutes <= 0) {
      throw new Error("La durée du cours doit être supérieure à 0");
    }

    if (props.dureeMinutes && props.dureeMinutes > 180) {
      throw new Error("Un cours ne peut pas dépasser 180 minutes");
    }

    return Cours.reconstitute({
      ...this.props,
      titre: props.titre?.trim() ?? this.props.titre,
      titreMg: props.titreMg !== undefined ? props.titreMg?.trim() ?? null : this.props.titreMg,
      description:
        props.description !== undefined ? props.description?.trim() ?? null : this.props.description,
      descriptionMg: props.descriptionMg !== undefined ? props.descriptionMg?.trim() ?? null : this.props.descriptionMg,
      ordre: props.ordre ?? this.props.ordre,
      dureeMinutes: props.dureeMinutes ?? this.props.dureeMinutes,
      typeCours: props.typeCours ?? this.props.typeCours,
      resume: props.resume !== undefined ? props.resume?.trim() ?? null : this.props.resume,
      resumeMg: props.resumeMg !== undefined ? props.resumeMg?.trim() ?? null : this.props.resumeMg,
      estGratuit: props.estGratuit ?? this.props.estGratuit,
      updatedAt: new Date(),
    });
  }

  // ─────────────────────────────────────────────
  // SERIALIZATION
  // ─────────────────────────────────────────────

  public toPublic() {
    return {
      id: this.props.id,
      moduleId: this.props.moduleId,
      titre: this.props.titre,
      titreMg: this.props.titreMg,
      description: this.props.description,
      descriptionMg: this.props.descriptionMg,
      ordre: this.props.ordre,
      dureeMinutes: this.props.dureeMinutes,
      typeCours: this.props.typeCours,
      resume: this.props.resume,
      resumeMg: this.props.resumeMg,
      estGratuit: this.props.estGratuit,
      estDebloque: this.props.estDebloque,
      vueCount: this.props.vueCount,
      createdAt: this.props.createdAt,
    };
  }

  public toResume() {
    return {
      id: this.props.id,
      titre: this.props.titre,
      titreMg: this.props.titreMg,
      typeCours: this.props.typeCours,
      dureeMinutes: this.props.dureeMinutes,
    };
  }
}