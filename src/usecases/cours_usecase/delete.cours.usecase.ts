// src/usecases/cours_usecase/delete.cours.usecase.ts

import { DeleteCoursResult } from "../../domain/dtos/cours.dtos.js";
import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import type { SupportGateway } from "../../domain/gateways/support.gateway.js";



export class DeleteCoursUseCase {
  private constructor(
    private readonly coursGateway: CoursGateway,
    private readonly supportGateway: SupportGateway,
    // optional cache invalidator callback (e.g. coursRepository.clearCache)
    private readonly invalidateCoursCache?: (moduleId?: string) => void
  ) {}

  public static create(
    coursGateway: CoursGateway,
    supportGateway: SupportGateway,
    invalidateCoursCache?: (moduleId?: string) => void
  ) {
    return new DeleteCoursUseCase(coursGateway, supportGateway, invalidateCoursCache);
  }

  public async execute(coursId: string): Promise<DeleteCoursResult> {
    // ─────────────────────────────────────────
    // VALIDATION DE L'ID
    // ─────────────────────────────────────────
    if (!coursId) {
      throw new Error("L'ID du cours est requis");
    }

    if (typeof coursId !== "string" || coursId.trim().length === 0) {
      throw new Error("L'ID du cours est invalide");
    }

    // ─────────────────────────────────────────
    // RECHERCHE DU COURS EXISTANT
    // ─────────────────────────────────────────
    const existingCours = await this.coursGateway.findById(coursId);

    if (!existingCours) {
      throw new Error("Cours non trouvé");
    }

    // Vérifier que moduleId existe
    const moduleId = existingCours.moduleId;
    if (!moduleId) {
      throw new Error("Le cours n'est pas associé à un module valide");
    }

    // ─────────────────────────────────────────
    // VÉRIFICATION : suppression du support associé
    // ─────────────────────────────────────────
    const support = await this.supportGateway.findByCoursId(coursId);
    
    if (support) {
      // Supprimer le support associé au cours
      await this.supportGateway.delete(support.id);
    }

    // ─────────────────────────────────────────
    // SUPPRESSION DU COURS
    // ─────────────────────────────────────────
    await this.coursGateway.delete(coursId);

    // Invalider le cache des cours pour refléter la suppression
    try {
      this.invalidateCoursCache?.();
    } catch (error: any) {
      console.warn("Erreur lors de l'invalidation du cache des cours:", error?.message);
    }

    // ─────────────────────────────────────────
    // RÉORGANISATION DES ORDRES DES COURS RESTANTS
    // ─────────────────────────────────────────
    // Récupérer tous les cours du même module
    const coursList = await this.coursGateway.findByModuleId(moduleId);
    
    // Filtrer pour exclure le cours supprimé et trier par ordre
    const remainingCours = coursList
      .filter(c => c.id !== coursId)
      .sort((a, b) => a.ordre - b.ordre);
    
    // Réorganiser les ordres (1, 2, 3, ...)
    for (let i = 0; i < remainingCours.length; i++) {
      const newOrdre = i + 1;
      const cours = remainingCours[i];
      if (cours && cours.ordre !== newOrdre) {
        const updatedCours = cours.update({ ordre: newOrdre });
        await this.coursGateway.update(updatedCours);
      }
    }

    return {
      success: true,
      id: coursId,
      message: `Cours "${existingCours.titre}" supprimé avec succès`,
    };
  }

  /**
   * Supprime un cours sans réorganisation des ordres
   * (utile pour les suppressions en masse ou les cas spécifiques)
   */
  public async deleteWithoutReorder(coursId: string): Promise<DeleteCoursResult> {
    if (!coursId) {
      throw new Error("L'ID du cours est requis");
    }

    const existingCours = await this.coursGateway.findById(coursId);

    if (!existingCours) {
      throw new Error("Cours non trouvé");
    }

    const support = await this.supportGateway.findByCoursId(coursId);
    
    if (support) {
      await this.supportGateway.delete(support.id);
    }

    await this.coursGateway.delete(coursId);

    return {
      success: true,
      id: coursId,
      message: `Cours "${existingCours.titre}" supprimé avec succès (sans réorganisation)`,
    };
  }

  /**
   * Supprime tous les cours d'un module
   */
  public async deleteByModuleId(moduleId: string): Promise<DeleteCoursResult> {
    if (!moduleId) {
      throw new Error("L'ID du module est requis");
    }

    const coursList = await this.coursGateway.findByModuleId(moduleId);

    if (coursList.length === 0) {
      return {
        success: true,
        id: moduleId,
        message: "Aucun cours à supprimer dans ce module",
      };
    }

    // Supprimer tous les supports puis tous les cours
    for (const cours of coursList) {
      const support = await this.supportGateway.findByCoursId(cours.id);
      if (support) {
        await this.supportGateway.delete(support.id);
      }
      await this.coursGateway.delete(cours.id);
    }

    return {
      success: true,
      id: moduleId,
      message: `${coursList.length} cours supprimés avec succès du module`,
    };
  }
}