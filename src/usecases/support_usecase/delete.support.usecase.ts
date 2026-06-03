// src/usecases/support_usecase/delete.support.usecase.ts

import type { SupportGateway } from "../../domain/gateways/support.gateway.js";

export interface DeleteSupportResult {
  success: boolean;
  id: string;
  message: string;
}

export class DeleteSupportUseCase {
  private constructor(private readonly supportGateway: SupportGateway) {}

  public static create(supportGateway: SupportGateway) {
    return new DeleteSupportUseCase(supportGateway);
  }

  public async execute(supportId: string): Promise<DeleteSupportResult> {
    // ─────────────────────────────────────────
    // VALIDATION DE L'ID
    // ─────────────────────────────────────────
    if (!supportId) {
      throw new Error("L'ID du support est requis");
    }

    if (typeof supportId !== "string" || supportId.trim().length === 0) {
      throw new Error("L'ID du support est invalide");
    }

    // ─────────────────────────────────────────
    // RECHERCHE DU SUPPORT EXISTANT
    // ─────────────────────────────────────────
    const existingSupport = await this.supportGateway.findById(supportId);

    if (!existingSupport) {
      throw new Error("Support non trouvé");
    }

    // ─────────────────────────────────────────
    // VÉRIFICATION : Un support publié ne peut pas être supprimé
    // ─────────────────────────────────────────
    if (existingSupport.status === "PUBLIE") {
      throw new Error("Un support publié ne peut pas être supprimé. Veuillez d'abord l'archiver.");
    }

    // ─────────────────────────────────────────
    // SUPPRESSION DU SUPPORT
    // ─────────────────────────────────────────
    await this.supportGateway.delete(supportId);

    return {
      success: true,
      id: supportId,
      message: `Support "${existingSupport.titre}" supprimé avec succès`,
    };
  }

  /**
   * Supprime un support même s'il est publié (force delete - admin uniquement)
   */
  public async forceDelete(supportId: string): Promise<DeleteSupportResult> {
    if (!supportId) {
      throw new Error("L'ID du support est requis");
    }

    const existingSupport = await this.supportGateway.findById(supportId);

    if (!existingSupport) {
      throw new Error("Support non trouvé");
    }

    await this.supportGateway.delete(supportId);

    return {
      success: true,
      id: supportId,
      message: `Support "${existingSupport.titre}" supprimé avec succès (force delete)`,
    };
  }

  /**
   * Supprime tous les supports d'un cours
   */
  public async deleteByCoursId(coursId: string): Promise<DeleteSupportResult> {
    if (!coursId) {
      throw new Error("L'ID du cours est requis");
    }

    const supports = await this.supportGateway.findAll({
      coursId,
      page: 1,
      limit: 100,
    });

    if (supports.data.length === 0) {
      return {
        success: true,
        id: coursId,
        message: "Aucun support à supprimer pour ce cours",
      };
    }

    let deletedCount = 0;
    for (const support of supports.data) {
      // Ne pas supprimer les supports publiés sauf si force delete
      if (support.status !== "PUBLIE") {
        await this.supportGateway.delete(support.id);
        deletedCount++;
      }
    }

    return {
      success: true,
      id: coursId,
      message: `${deletedCount} support(s) supprimé(s) avec succès pour le cours`,
    };
  }
}