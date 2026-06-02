// src/domain/entities/support.entity.ts

// src/domain/entities/support.entity.ts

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
  moduleId: string;

  titre: string;
  description: string | null;

  type: TypeSupport;
  urlFichier: string;
  mimeType: string | null;

  tailleMo: number | null;
  dureeSecondes: number | null;

  ordre: number;

  // SECURITY
  isStreamable: boolean;
  isOfflineAllowed: boolean;

  accessLevel: AccessLevel;
  status: SupportStatus;
  isDownloadable: boolean;
  version: number;

  createdAt: Date;
  updatedAt: Date;
}
/**
 * ─────────────────────────────────────────────
 * DOMAIN ENTITY
 * ─────────────────────────────────────────────
 */

export class Support {

  private constructor(private readonly props: SupportProps) {}

  // ─────────────────────────────────────────────
  // FACTORY (CREATE)
  // ─────────────────────────────────────────────
  public static create(input: {

    moduleId: string;

    titre: string;

    description?: string | null | undefined;

    type: TypeSupport;

    urlFichier: string;

    mimeType?: string | null | undefined;

    tailleMo?: number | null | undefined;

    dureeSecondes?: number | null | undefined;

    ordre: number;

    accessLevel?: AccessLevel | undefined;

  }): Support {

    // ───────── VALIDATION TITRE ─────────
    if (!input.titre || input.titre.trim().length < 3) {
      throw new Error("Titre du support invalide");
    }

    // ───────── VALIDATION URL ─────────
    if (!input.urlFichier.startsWith("https://res.cloudinary.com/")) {
      throw new Error("Le support doit provenir de Cloudinary");
    }

    // ───────── REGLES METIER TYPES ─────────
    const isVideo = input.type === TYPE_SUPPORT.VIDEO;

    const isPdf = input.type === TYPE_SUPPORT.PDF;

    // VIDEO = jamais téléchargeable
    if (isVideo && input.accessLevel === ACCESSLEVEL.FREE) {
      // OK
    }

    // VIDEO strictement streaming
    const isDownloadable = false;

    const isStreamable =
      isVideo ||
      isPdf ||
      input.type === TYPE_SUPPORT.AUDIO;

    // OFFLINE RULE (très strict)
    const isOfflineAllowed =
      input.accessLevel !== ACCESSLEVEL.VIP &&
      !isVideo;

    // ───────── BUSINESS RULES ─────────
    if (isVideo && isOfflineAllowed) {
      throw new Error("Une vidéo ne peut pas être disponible hors ligne");
    }

    return new Support({

      id: crypto.randomUUID(),

      moduleId: input.moduleId,

      titre: input.titre.trim(),

      description: input.description ?? null,

      type: input.type,

      urlFichier: input.urlFichier,

      mimeType: input.mimeType ?? null,

      tailleMo: input.tailleMo ?? null,

      dureeSecondes: input.dureeSecondes ?? null,

      ordre: input.ordre,

      // ───────── SECURITY DEFAULTS ─────────
      isStreamable,

      isDownloadable,

      isOfflineAllowed,

      accessLevel: input.accessLevel ?? ACCESSLEVEL.FREE,

      status: SUPPORTSTATUS.PUBLIE,

      version: 1,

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
  get moduleId() { return this.props.moduleId; }
  get titre() { return this.props.titre; }
  get type() { return this.props.type; }
  get description(){return this.props.description}
  get accessLevel(){return this.props.accessLevel}
  get status(){return this.props.status}
  get mimeType(){return this.props.mimeType}
  get tailleMo(){return this.props.tailleMo}
  get urlFichier() { return this.props.urlFichier; }
  get isStreamable() { return this.props.isStreamable; }
  get ordre(){return this.props.ordre}
  get dureeSecondes(){return this.props.dureeSecondes
  }
  get createdAt(){return this.props.createdAt}
  get updatedAt(){return this.props.updatedAt}
  get isDownloadable() { return this.props.isDownloadable; }
  get isOfflineAllowed() { return this.props.isOfflineAllowed; }

  // ─────────────────────────────────────────────
  // BUSINESS METHODS
  // ─────────────────────────────────────────────

  /**
   * Vérifie si l'utilisateur peut accéder au support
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

  public getSecureUrl(): string {

    if (!this.props.isStreamable) {
      throw new Error("Support non streamable");
    }

    return this.props.urlFichier;
  }

  public canBeOffline(hasSubscription: boolean): boolean {

    return hasSubscription && this.props.isOfflineAllowed;
  }

  /**
   * Lecture sécurisée uniquement (pas de download direct)
   */


  // ─────────────────────────────────────────────
  // SERIALIZATION
  // ─────────────────────────────────────────────
// Règle métier globale : aucun support n'est téléchargeable
// private static forbiddenDownload = new Set<TypeSupport>([
//   TYPE_SUPPORT.VIDEO,
//   TYPE_SUPPORT.PDF,
//   TYPE_SUPPORT.AUDIO,
//   TYPE_SUPPORT.SLIDES
// ]);

// private static assertNotDownloadable(type: TypeSupport): void {
//   if (this.forbiddenDownload.has(type)) {
//     throw new Error("Ce type de support ne peut pas être téléchargé");
//   }
// }
  public toPublic() {

    return {

      id: this.props.id,

      moduleId: this.props.moduleId,

      titre: this.props.titre,

      description: this.props.description,

      type: this.props.type,

      urlFichier: this.props.urlFichier,

      isStreamable: this.props.isStreamable,

      isDownloadable: false,

      isOfflineAllowed: this.props.isOfflineAllowed,

      accessLevel: this.props.accessLevel,

      ordre: this.props.ordre,

      dureeSecondes: this.props.dureeSecondes,
    };
  }
}

