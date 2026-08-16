// src/usecases/support_usecase/update.support.usecase.ts

import type { SupportGateway } from "../../domain/gateways/support.gateway.js";
import type { UpdateSupportDTO, UpdateSupportResult } from "../../domain/dtos/support.dtos.js";
import { AccessLevel, SupportStatus } from "../../shared/constant.js";

export class UpdateSupportUseCase {
  private constructor(private readonly supportGateway: SupportGateway) {}

  public static create(supportGateway: SupportGateway) {
    return new UpdateSupportUseCase(supportGateway);
  }

  public async execute(dto: UpdateSupportDTO): Promise<UpdateSupportResult> {
    // ─────────────────────────────────────────
    // VALIDATION DE L'ID
    // ─────────────────────────────────────────
    if (!dto.supportId) {
      throw new Error("L'ID du support est requis");
    }

    if (typeof dto.supportId !== "string" || dto.supportId.trim().length === 0) {
      throw new Error("L'ID du support est invalide");
    }

    // ─────────────────────────────────────────
    // RECHERCHE DU SUPPORT EXISTANT
    // ─────────────────────────────────────────
    const existingSupport = await this.supportGateway.findById(dto.supportId);

    if (!existingSupport) {
      throw new Error("Support non trouvé");
    }

    // ─────────────────────────────────────────
    // VALIDATIONS MÉTIER
    // ─────────────────────────────────────────

    // RG-TS-001 : Validation du titre
    if (dto.titre !== undefined) {
      if (!dto.titre || dto.titre.trim().length < 3) {
        throw new Error("Le titre doit contenir au moins 3 caractères");
      }
      if (dto.titre.length > 255) {
        throw new Error("Le titre ne peut pas dépasser 255 caractères");
      }
    }

    // RG-TS-002 : Validation de l'URL (ajoutée)
    if (dto.urlFichier !== undefined) {
      if (typeof dto.urlFichier !== "string") {
        throw new Error("L'URL du fichier doit être une chaîne de caractères");
      }
      if (!dto.urlFichier.startsWith('https://res.cloudinary.com/')) {
        throw new Error("L'URL du fichier doit provenir de Cloudinary");
      }
      if (dto.urlFichier.length > 500) {
        throw new Error("L'URL du fichier ne peut pas dépasser 500 caractères");
      }
    }

    // RG-TS-003 : Validation du niveau d'accès
    if (dto.accessLevel !== undefined) {
      const validAccessLevels = ["FREE", "PREMIUM", "VIP"];
      if (!validAccessLevels.includes(dto.accessLevel)) {
        throw new Error("Niveau d'accès invalide");
      }
    }

    // RG-TS-004 : Validation du statut
    if (dto.status !== undefined) {
      const validStatuses = ["BROUILLON", "PUBLIE", "ARCHIVE"];
      if (!validStatuses.includes(dto.status)) {
        throw new Error("Statut invalide");
      }
    }

    // RG-TS-005 : Validation de l'ordre
    if (dto.ordre !== undefined && dto.ordre <= 0) {
      throw new Error("L'ordre doit être supérieur à 0");
    }

    // RG-TS-006 : Validation de la description
    if (dto.description !== undefined && dto.description && dto.description.length > 2000) {
      throw new Error("La description ne peut pas dépasser 2000 caractères");
    }

    // ─────────────────────────────────────────
    // CONSTRUCTION DE L'OBJET DE MISE À JOUR
    // ─────────────────────────────────────────
    const updatePayload: {
      titre?: string;
      titreMg?: string | null;
      description?: string | null;
      descriptionMg?: string | null;
      ordre?: number;
      accessLevel?: AccessLevel;
      status?: SupportStatus;
      urlFichier?: string;
    } = {};

    if (dto.titre !== undefined) {
      updatePayload.titre = dto.titre.trim();
    }

    if (dto.titreMg !== undefined) {
      updatePayload.titreMg = dto.titreMg?.trim() ?? null;
    }

    if (dto.description !== undefined) {
      updatePayload.description = dto.description?.trim() ?? null;
    }

    if (dto.descriptionMg !== undefined) {
      updatePayload.descriptionMg = dto.descriptionMg?.trim() ?? null;
    }

    if (dto.ordre !== undefined) {
      updatePayload.ordre = dto.ordre;
    }

    if (dto.accessLevel !== undefined) {
      updatePayload.accessLevel = dto.accessLevel as AccessLevel;
    }

    if (dto.status !== undefined) {
      updatePayload.status = dto.status as SupportStatus;
    }

    if (dto.urlFichier !== undefined) {
      updatePayload.urlFichier = dto.urlFichier;
    }

    // ─────────────────────────────────────────
    // MISE À JOUR DE L'ENTITÉ
    // ─────────────────────────────────────────
    const updatedSupport = existingSupport.update(updatePayload);

    // ─────────────────────────────────────────
    // PERSISTANCE
    // ─────────────────────────────────────────
    const savedSupport = await this.supportGateway.update(updatedSupport);

    // ─────────────────────────────────────────
    // CONSTRUCTION DU RÉSULTAT
    // ─────────────────────────────────────────
    return {
      id: savedSupport.id,
      coursId: savedSupport.coursId,
      titre: savedSupport.titre,
      titreMg: savedSupport.titreMg,
      description: savedSupport.description,
      descriptionMg: savedSupport.descriptionMg,
      type: savedSupport.type,
      urlFichier: savedSupport.urlFichier,
      mimeType: savedSupport.mimeType,
      tailleMo: savedSupport.tailleMo,
      dureeSecondes: savedSupport.dureeSecondes,
      ordre: savedSupport.ordre,
      isStreamable: savedSupport.isStreamable,
      isOfflineAllowed: savedSupport.isOfflineAllowed,
      accessLevel: savedSupport.accessLevel,
      status: savedSupport.status,
      version: savedSupport.version,
      createdAt: savedSupport.createdAt,
      updatedAt: savedSupport.updatedAt,
    };
  }

  /**
   * Met à jour uniquement le statut d'un support
   */
  public async updateStatus(
    supportId: string,
    status: SupportStatus
  ): Promise<UpdateSupportResult> {
    if (!supportId) {
      throw new Error("L'ID du support est requis");
    }

    const validStatuses = ["BROUILLON", "PUBLIE", "ARCHIVE"];
    if (!validStatuses.includes(status)) {
      throw new Error("Statut invalide");
    }

    const existingSupport = await this.supportGateway.findById(supportId);

    if (!existingSupport) {
      throw new Error("Support non trouvé");
    }

    const updatedSupport = existingSupport.update({ status });
    const savedSupport = await this.supportGateway.update(updatedSupport);

    return {
      id: savedSupport.id,
      coursId: savedSupport.coursId,
      titre: savedSupport.titre,
      titreMg: savedSupport.titreMg,
      description: savedSupport.description,
      descriptionMg: savedSupport.descriptionMg,
      type: savedSupport.type,
      urlFichier: savedSupport.urlFichier,
      mimeType: savedSupport.mimeType,
      tailleMo: savedSupport.tailleMo,
      dureeSecondes: savedSupport.dureeSecondes,
      ordre: savedSupport.ordre,
      isStreamable: savedSupport.isStreamable,
      isOfflineAllowed: savedSupport.isOfflineAllowed,
      accessLevel: savedSupport.accessLevel,
      status: savedSupport.status,
      version: savedSupport.version,
      createdAt: savedSupport.createdAt,
      updatedAt: savedSupport.updatedAt,
    };
  }

  /**
   * Publie un support
   */
  public async publish(supportId: string): Promise<UpdateSupportResult> {
    return this.updateStatus(supportId, "PUBLIE");
  }

  /**
   * Archive un support
   */
  public async archive(supportId: string): Promise<UpdateSupportResult> {
    return this.updateStatus(supportId, "ARCHIVE");
  }

  /**
   * Restaure un support archivé
   */
  public async restore(supportId: string): Promise<UpdateSupportResult> {
    if (!supportId) {
      throw new Error("L'ID du support est requis");
    }

    const existingSupport = await this.supportGateway.findById(supportId);

    if (!existingSupport) {
      throw new Error("Support non trouvé");
    }

    if (existingSupport.status !== "ARCHIVE") {
      throw new Error("Seul un support archivé peut être restauré");
    }

    return this.updateStatus(supportId, "PUBLIE");
  }

  public async getSupportById(supportId: string): Promise<any> {
  if (!supportId) {
    throw new Error("L'ID du support est requis");
  }
  
  const support = await this.supportGateway.findById(supportId);
  if (!support) {
    throw new Error("Support non trouvé");
  }
  
  return support;
}
}