// src/domain/entities/module.entity.ts (version complète)

import crypto from "crypto";
import { MODULE_MIN_COURS } from "../../shared/constant";

export interface ModuleProps {
  id: string;
  formationId: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  ordre: number;
  duree: number;
  prerequisIds: string[];
  estGratuit: boolean;
  validationHumaine: boolean;
  image?: string | null;
  // Nombre de cours dans le module (peut être calculé ou stocké)
  nombreCours: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Module {
  private constructor(private readonly props: ModuleProps) {}

  // ─────────────────────────────────────────────
  // FACTORY (CREATE)
  // ─────────────────────────────────────────────
  public static create(input: {
    formationId: string;
    titre: string;
    titreMg?: string | null | undefined;
    description?: string | null | undefined;
    descriptionMg?: string | null | undefined;
    ordre: number;
    duree: number;
    image?: string | null | undefined;
    prerequisIds?: string[] | undefined;
    estGratuit?: boolean | undefined;
    validationHumaine?: boolean | undefined;
  }): Module {
    // RG-MOD-001 : Titre valide
    if (input.titre.trim().length < 3) {
      throw new Error("Le titre du module doit contenir au moins 3 caractères");
    }

    // RG-MOD-002 : Ordre valide
    if (input.ordre <= 0) {
      throw new Error("L'ordre du module doit être supérieur à 0");
    }

    // RG-MOD-003 : Durée valide
    if (input.duree <= 0) {
      throw new Error("La durée du module doit être supérieure à 0");
    }

    // RG-MOD-004 : Durée maximale (optionnelle)
    if (input.duree > 600) {
      throw new Error("Un module ne peut pas dépasser 600 minutes (10 heures)");
    }

    return new Module({
      id: crypto.randomUUID(),
      formationId: input.formationId,
      titre: input.titre.trim(),
      titreMg: input.titreMg?.trim() || input.titre.trim(),
      description: input.description?.trim() ?? null,
      descriptionMg: input.descriptionMg?.trim() || input.description?.trim() || input.titre.trim(),
      ordre: input.ordre,
      duree: input.duree,
      prerequisIds: input.prerequisIds ?? [],
      estGratuit: input.estGratuit ?? false,
      validationHumaine: input.validationHumaine ?? false,
      image: input.image ?? null,
      nombreCours: 0, // Initialisé à 0, sera mis à jour quand les cours sont ajoutés
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // ─────────────────────────────────────────────
  // RECONSTITUTION
  // ─────────────────────────────────────────────
  public static reconstitute(props: ModuleProps): Module {
    return new Module(props);
  }

  // ─────────────────────────────────────────────
  // GETTERS
  // ─────────────────────────────────────────────
  get id() { return this.props.id; }
  get formationId() { return this.props.formationId; }
  get titre() { return this.props.titre; }
  get titreMg() { return this.props.titreMg; }
  get description() { return this.props.description; }
  get descriptionMg() { return this.props.descriptionMg; }
  get ordre() { return this.props.ordre; }
  get duree() { return this.props.duree; }
  get prerequisIds() { return this.props.prerequisIds; }
  get estGratuit() { return this.props.estGratuit; }
  get validationHumaine() { return this.props.validationHumaine; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }
  get image() { return this.props.image; }
  get nombreCours() { return this.props.nombreCours; }

  // ─────────────────────────────────────────────
  // BUSINESS METHODS
  // ─────────────────────────────────────────────

  /**
   * RG-MOD-005 : Vérifie si le module est accessible
   */
  public estAccessible(modulesCompletes: string[]): boolean {
    if (this.props.prerequisIds.length === 0) {
      return true;
    }
    return this.props.prerequisIds.every((moduleId) =>
      modulesCompletes.includes(moduleId)
    );
  }

  /**
   * RG-MOD-006 : Vérifie si le module a au moins 1 cours
   */
  public aAuMoinsUnCours(): boolean {
    return this.props.nombreCours >= MODULE_MIN_COURS;
  }

  /**
   * RG-MOD-007 : Met à jour le nombre de cours
   */
  public mettreAJourNombreCours(nouveauNombre: number): Module {
    if (nouveauNombre < 0) {
      throw new Error("Le nombre de cours ne peut pas être négatif");
    }

    return Module.reconstitute({
      ...this.props,
      nombreCours: nouveauNombre,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-MOD-008 : Calcule la durée totale du module (sera agrégée depuis les cours)
   */
  public calculerDureeDepuisCours(dureeCours: number): Module {
    if (dureeCours <= 0) {
      throw new Error("La durée totale des cours doit être supérieure à 0");
    }

    return Module.reconstitute({
      ...this.props,
      duree: dureeCours,
      updatedAt: new Date(),
    });
  }

  // ─────────────────────────────────────────────
  // UPDATE
  // ─────────────────────────────────────────────
  public update(
    props: Partial<{
      titre: string;
      titreMg: string | null;
      description: string | null;
      descriptionMg: string | null;
      ordre: number;
      duree: number;
      prerequisIds: string[];
      estGratuit: boolean;
      validationHumaine: boolean;
      image: string | null;
    }>
  ): Module {
    if (props.titre && props.titre.trim().length < 3) {
      throw new Error("Le titre du module doit contenir au moins 3 caractères");
    }

    if (props.ordre && props.ordre <= 0) {
      throw new Error("L'ordre du module doit être supérieur à 0");
    }

    if (props.duree && props.duree <= 0) {
      throw new Error("La durée du module doit être supérieure à 0");
    }

    if (props.duree && props.duree > 600) {
      throw new Error("Un module ne peut pas dépasser 600 minutes");
    }

    return Module.reconstitute({
      ...this.props,
      titre: props.titre?.trim() ?? this.props.titre,
      titreMg: props.titreMg !== undefined ? props.titreMg?.trim() ?? null : this.props.titreMg,
      description:
        props.description !== undefined
          ? props.description?.trim() ?? null
          : this.props.description,
      descriptionMg: props.descriptionMg !== undefined ? props.descriptionMg?.trim() ?? null : this.props.descriptionMg,
      ordre: props.ordre ?? this.props.ordre,
      duree: props.duree ?? this.props.duree,
      prerequisIds: props.prerequisIds ?? this.props.prerequisIds,
      estGratuit: props.estGratuit ?? this.props.estGratuit,
      validationHumaine: props.validationHumaine ?? this.props.validationHumaine,
      image: props.image !== undefined ? props.image : this.props.image ?? null,
      updatedAt: new Date(),
    });
  }

  // ─────────────────────────────────────────────
  // SERIALIZATION
  // ─────────────────────────────────────────────
  public toPublic() {
    return {
      id: this.props.id,
      formationId: this.props.formationId,
      titre: this.props.titre,
      titreMg: this.props.titreMg,
      description: this.props.description,
      descriptionMg: this.props.descriptionMg,
      ordre: this.props.ordre,
      duree: this.props.duree,
      prerequisIds: this.props.prerequisIds,
      estGratuit: this.props.estGratuit,
      validationHumaine: this.props.validationHumaine,
      image: this.props.image,
      nombreCours: this.props.nombreCours,
      createdAt: this.props.createdAt,
    };
  }
}