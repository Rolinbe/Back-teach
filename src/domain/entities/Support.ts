// src/domain/entities/support.entity.ts (version corrigée avec coursId)

import crypto from "crypto";
import {
  ACCESSLEVEL,
  AccessLevel,
  SUPPORTSTATUS,
  SupportStatus,
  TYPE_SUPPORT,
  type TypeSupport
} from "../../shared/constant";

export interface SupportProps {
  id: string;
  coursId: string; // ← Changé: moduleId → coursId

  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;

  type: TypeSupport;
  urlFichier: string;
  mimeType: string | null;

  tailleMo: number | null;
  dureeSecondes: number | null;

  ordre: number;

  isStreamable: boolean;
  isOfflineAllowed: boolean;

  accessLevel: AccessLevel;
  status: SupportStatus;
  // isDownloadable: boolean;
  version: number;

  createdAt: Date;
  updatedAt: Date;
}

export class Support {
  private constructor(private readonly props: SupportProps) {}

  // ─────────────────────────────────────────────
  // FACTORY (CREATE)
  // ─────────────────────────────────────────────
// src/domain/entities/Support.ts

public update(props: Partial<{
    titre: string;
    titreMg: string | null;
    description: string | null;
    descriptionMg: string | null;
    ordre: number;
    accessLevel: AccessLevel;
    status: SupportStatus;
    urlFichier: string;  // ✅ AJOUTER CETTE LIGNE
  }>): Support {
    // Validation du titre
    if (props.titre !== undefined) {
      if (!props.titre || props.titre.trim().length < 3) {
        throw new Error("Le titre doit contenir au moins 3 caractères");
      }
      if (props.titre.length > 255) {
        throw new Error("Le titre ne peut pas dépasser 255 caractères");
      }
    }

    // Validation de l'ordre
    if (props.ordre !== undefined && props.ordre <= 0) {
      throw new Error("L'ordre doit être supérieur à 0");
    }

    // Validation de la description
    if (props.description !== undefined && props.description && props.description.length > 2000) {
      throw new Error("La description ne peut pas dépasser 2000 caractères");
    }

    // ✅ Validation de l'URL
    if (props.urlFichier !== undefined) {
      if (!props.urlFichier || props.urlFichier.trim().length === 0) {
        throw new Error("L'URL du fichier ne peut pas être vide");
      }
      if (!props.urlFichier.includes('cloudinary.com')) {
        throw new Error("L'URL doit provenir de Cloudinary");
      }
    }

    // Validation du statut (ne peut pas revenir en arrière depuis PUBLIE vers BROUILLON)
    if (props.status !== undefined && this.props.status === "PUBLIE" && props.status === "BROUILLON") {
      throw new Error("Un support publié ne peut pas revenir en brouillon");
    }

    // Création de la nouvelle instance avec les valeurs mises à jour
    return Support.reconstitute({
      ...this.props,
      titre: props.titre !== undefined ? props.titre.trim() : this.props.titre,
      titreMg: props.titreMg !== undefined ? props.titreMg?.trim() ?? null : this.props.titreMg,
      description: props.description !== undefined ? props.description?.trim() ?? null : this.props.description,
      descriptionMg: props.descriptionMg !== undefined ? props.descriptionMg?.trim() ?? null : this.props.descriptionMg,
      ordre: props.ordre !== undefined ? props.ordre : this.props.ordre,
      accessLevel: props.accessLevel !== undefined ? props.accessLevel : this.props.accessLevel,
      status: props.status !== undefined ? props.status : this.props.status,
      urlFichier: props.urlFichier !== undefined ? props.urlFichier : this.props.urlFichier,  // ✅ AJOUTER
      updatedAt: new Date(),
      version: this.props.version + 1,
    });
  }
  public static create(input: {
    coursId: string; // ← Changé: moduleId → coursId
    titre: string;
    titreMg?: string | null | undefined;
    description?: string | null | undefined;
    descriptionMg?: string | null | undefined;
    type: TypeSupport;
    urlFichier: string;
    mimeType?: string | null | undefined;
    tailleMo?: number | null | undefined;
    dureeSecondes?: number | null | undefined;
    ordre: number;
    version: number;
    accessLevel?: AccessLevel | undefined;
  }): Support {
    // RG-TS-001 : Titre valide
    if (!input.titre || input.titre.trim().length < 3) {
      throw new Error("Titre du support invalide");
    }

    // RG-TS-002 : URL Cloudinary
    if (!input.urlFichier.startsWith("https://res.cloudinary.com/")) {
      throw new Error("Le support doit provenir de Cloudinary");
    }

    const isVideo = input.type === TYPE_SUPPORT.VIDEO;
    const isPdf = input.type === TYPE_SUPPORT.PDF;
    const isAudio = input.type === TYPE_SUPPORT.AUDIO;
    const isPpt = input.type === TYPE_SUPPORT.PPT || input.type === TYPE_SUPPORT.PPTX;

    // RG-TS-003 : Contraintes vidéo
    if (isVideo && !input.dureeSecondes) {
      throw new Error("La durée est requise pour une vidéo");
    }

    if (isVideo && input.dureeSecondes && input.dureeSecondes > 3600) {
      throw new Error("Une vidéo ne peut pas dépasser 60 minutes");
    }

    // RG-TS-004 : Contraintes PDF
    if (isPdf && input.tailleMo && input.tailleMo > 50) {
      throw new Error("Un PDF ne peut pas dépasser 50 Mo");
    }

    // RG-TS-005 : Contraintes PPT/PPTX
    if (isPpt && input.tailleMo && input.tailleMo > 100) {
      throw new Error("Un PPT/PPTX ne peut pas dépasser 100 Mo");
    }

    // RG-TS-006 : Contraintes audio
    if (isAudio && input.dureeSecondes && input.dureeSecondes > 1800) {
      throw new Error("Un audio ne peut pas dépasser 30 minutes");
    }

    if (isAudio && input.tailleMo && input.tailleMo > 100) {
      throw new Error("Un fichier audio ne peut pas dépasser 100 Mo");
    }

    // RG-SEC-001 : Règles de streaming
    const isStreamable = isVideo || isPdf || isAudio;

    // RG-SEC-002 : Règles hors-ligne (VIDEO jamais offline)
    const isOfflineAllowed = !isVideo && input.accessLevel !== ACCESSLEVEL.VIP;

    // RG-SEC-003 : Vidéo jamais téléchargeable
    const isDownloadable = !isVideo;

    // RG-TS-007 : Vidéo ne peut pas être offline
    if (isVideo && isOfflineAllowed) {
      throw new Error("Une vidéo ne peut pas être disponible hors ligne");
    }

    return new Support({
      id: crypto.randomUUID(),
      coursId: input.coursId,
      titre: input.titre.trim(),
      titreMg: input.titreMg?.trim() || input.titre.trim(),
      description: input.description ?? null,
      descriptionMg: input.descriptionMg?.trim() || input.description?.trim() || input.titre.trim(),
      type: input.type,
      urlFichier: input.urlFichier,
      mimeType: input.mimeType ?? null,
      tailleMo: input.tailleMo ?? null,
      dureeSecondes: input.dureeSecondes ?? null,
      ordre: input.ordre,
      isStreamable,
      // isDownloadable,
      isOfflineAllowed,
      accessLevel: input.accessLevel ?? ACCESSLEVEL.FREE,
      status: SUPPORTSTATUS.PUBLIE,
      version: input.version,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // ─────────────────────────────────────────────
  // RECONSTITUTION (FROM DB)
  // ─────────────────────────────────────────────
  public static reconstitute(props: SupportProps): Support {
    return new Support(props);
  }

  // ─────────────────────────────────────────────
  // GETTERS
  // ─────────────────────────────────────────────
  get id() { return this.props.id; }
  get coursId() { return this.props.coursId; } // ← Changé
  get titre() { return this.props.titre; }
  get titreMg() { return this.props.titreMg; }
  get type() { return this.props.type; }
  get description() { return this.props.description; }
  get descriptionMg() { return this.props.descriptionMg; }
  get accessLevel() { return this.props.accessLevel; }
  get status() { return this.props.status; }
  get mimeType() { return this.props.mimeType; }
  get tailleMo() { return this.props.tailleMo; }
  get urlFichier() { return this.props.urlFichier; }
  get isStreamable() { return this.props.isStreamable; }
  get ordre() { return this.props.ordre; }
  get dureeSecondes() { return this.props.dureeSecondes; }
  get version(){return this.props.version}
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }
  // get isDownloadable() { return this.props.isDownloadable; }
  get isOfflineAllowed() { return this.props.isOfflineAllowed; }

  // ─────────────────────────────────────────────
  // BUSINESS METHODS
  // ─────────────────────────────────────────────

  /**
   * RG-ACC-001 : Vérifie si l'utilisateur peut accéder au support
   */
  public canAccess(userLevel: AccessLevel): boolean {
    if (this.props.status !== SUPPORTSTATUS.PUBLIE) {
      return false;
    }

    if (this.props.accessLevel === ACCESSLEVEL.FREE) return true;
    if (this.props.accessLevel === ACCESSLEVEL.PREMIUM) {
      return userLevel === ACCESSLEVEL.PREMIUM || userLevel === ACCESSLEVEL.VIP;
    }
    if (this.props.accessLevel === ACCESSLEVEL.VIP) {
      return userLevel === ACCESSLEVEL.VIP;
    }
    return false;
  }

  /**
   * RG-OFF-001 : Vérifie si le support peut être utilisé hors-ligne
   */
  public canBeOffline(hasSubscription: boolean): boolean {
    return hasSubscription && this.props.isOfflineAllowed;
  }

  /**
   * RG-SEC-004 : URL sécurisée pour streaming
   */
  public getSecureUrl(): string {
    if (!this.props.isStreamable) {
      throw new Error("Ce support n'est pas streamable");
    }
    return this.props.urlFichier;
  }

  /**
   * RG-TS-008 : Vérifie si le support est une vidéo
   */
  public isVideo(): boolean {
    return this.props.type === TYPE_SUPPORT.VIDEO;
  }

  /**
   * RG-TS-009 : Vérifie si le support est un PDF
   */
  public isPdf(): boolean {
    return this.props.type === TYPE_SUPPORT.PDF;
  }

  /**
   * RG-TS-010 : Vérifie si le support est un PPT/PPTX
   */
  public isPpt(): boolean {
    return this.props.type === TYPE_SUPPORT.PPT || this.props.type === TYPE_SUPPORT.PPTX;
  }

  // ─────────────────────────────────────────────
  // SERIALIZATION
  // ─────────────────────────────────────────────
  public toPublic() {
    return {
      id: this.props.id,
      coursId: this.props.coursId,
      titre: this.props.titre,
      titreMg: this.props.titreMg,
      description: this.props.description,
      descriptionMg: this.props.descriptionMg,
      type: this.props.type,
      urlFichier: this.props.isStreamable ? this.props.urlFichier : null,
      isStreamable: this.props.isStreamable,
      isDownloadable: false,
      isOfflineAllowed: this.props.isOfflineAllowed,
      accessLevel: this.props.accessLevel,
      ordre: this.props.ordre,
      dureeSecondes: this.props.dureeSecondes,
      tailleMo: this.props.tailleMo,
    };
  }
}