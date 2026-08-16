// src/usecases/cours_usecase/update.cours.usecase.ts

import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import type { SupportGateway } from "../../domain/gateways/support.gateway.js";
import type { UpdateCoursResult, UpdateCoursDTO } from "../../domain/dtos/cours.dtos.js";
import type { TypeCours } from "../../shared/constant.js";

export class UpdateCoursUseCase {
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
    return new UpdateCoursUseCase(coursGateway, supportGateway, invalidateCoursCache);
  }

  public async execute(dto: UpdateCoursDTO): Promise<UpdateCoursResult> {
    // ─────────────────────────────────────────
    // VALIDATION DE L'ID
    // ─────────────────────────────────────────
    if (!dto.coursId) {
      throw new Error("L'ID du cours est requis");
    }

    if (typeof dto.coursId !== "string" || dto.coursId.trim().length === 0) {
      throw new Error("L'ID du cours est invalide");
    }
    // ─────────────────────────────────────────
    // RECHERCHE DU COURS EXISTANT
    // ─────────────────────────────────────────
    const existingCours = await this.coursGateway.findById(dto.coursId);

    if (!existingCours) {
      throw new Error("Cours non trouvé");
    }

    // ─────────────────────────────────────────
    // VALIDATIONS MÉTIER
    // ─────────────────────────────────────────

    // RG-TC-001 : Validation du titre
    if (dto.titre !== undefined) {
      if (!dto.titre || dto.titre.trim().length < 3) {
        throw new Error("Le titre doit contenir au moins 3 caractères");
      }
      if (dto.titre.length > 255) {
        throw new Error("Le titre ne peut pas dépasser 255 caractères");
      }
    }

    // RG-TC-002 & RG-TC-003 : Validation de la durée
    if (dto.dureeMinutes !== undefined) {
      if (dto.dureeMinutes <= 0) {
        throw new Error("La durée doit être supérieure à 0");
      }
      if (dto.dureeMinutes > 180) {
        throw new Error("La durée ne peut pas dépasser 180 minutes (3 heures)");
      }
    }

    // RG-TC-004 : Validation du type de cours
    let validTypeCours: TypeCours | undefined;
    if (dto.typeCours !== undefined) {
      const validTypes = ["THEORIQUE", "PRATIQUE", "QUIZ", "PROJET"];
      if (!validTypes.includes(dto.typeCours)) {
        throw new Error(`Type de cours invalide. Valeurs acceptées: ${validTypes.join(", ")}`);
      }
      validTypeCours = dto.typeCours as TypeCours;
    }

    // RG-HIER-005 : Validation de l'ordre (si changement d'ordre)
    if (dto.ordre !== undefined && dto.ordre !== existingCours.ordre) {
      if (dto.ordre <= 0) {
        throw new Error("L'ordre doit être supérieur à 0");
      }

      // Vérifier si un autre cours a déjà cet ordre dans le même module
      const coursList = await this.coursGateway.findByModuleId(existingCours.moduleId);
      const coursWithSameOrder = coursList.find((c) => c.ordre === dto.ordre && c.id !== dto.coursId);
      
      if (coursWithSameOrder) {
        throw new Error(`Un cours avec l'ordre ${dto.ordre} existe déjà dans ce module`);
      }
    }

    // Validation de la description (max 2000 caractères)
    if (dto.description !== undefined && dto.description && dto.description.length > 2000) {
      throw new Error("La description ne peut pas dépasser 2000 caractères");
    }

    // Validation du résumé (max 500 caractères)
    if (dto.resume !== undefined && dto.resume && dto.resume.length > 500) {
      throw new Error("Le résumé ne peut pas dépasser 500 caractères");
    }

    // ─────────────────────────────────────────
    // CONSTRUCTION DE L'OBJET DE MISE À JOUR
    // AVEC GESTION exactOptionalPropertyTypes
    // ─────────────────────────────────────────
    
    // Créer un objet avec les propriétés définies uniquement
    const updatePayload: {
      titre?: string;
      titreMg?: string | null;
      description?: string | null;
      descriptionMg?: string | null;
      ordre?: number;
      dureeMinutes?: number;
      typeCours?: TypeCours;
      resume?: string | null;
      resumeMg?: string | null;
      estGratuit?: boolean;
    } = {};

    // Ajouter uniquement les propriétés qui sont réellement définies
    if (dto.titre !== undefined) {
      updatePayload.titre = dto.titre;
    }

    if (dto.titreMg !== undefined) {
      updatePayload.titreMg = dto.titreMg?.trim() ?? null;
    }

    if (dto.description !== undefined) {
      updatePayload.description = dto.description;
    }

    if (dto.descriptionMg !== undefined) {
      updatePayload.descriptionMg = dto.descriptionMg?.trim() ?? null;
    }

    if (dto.ordre !== undefined) {
      updatePayload.ordre = dto.ordre;
    }

    if (dto.dureeMinutes !== undefined) {
      updatePayload.dureeMinutes = dto.dureeMinutes;
    }

    if (validTypeCours !== undefined) {
      updatePayload.typeCours = validTypeCours;
    }

    if (dto.resume !== undefined) {
      updatePayload.resume = dto.resume;
    }

    if (dto.resumeMg !== undefined) {
      updatePayload.resumeMg = dto.resumeMg?.trim() ?? null;
    }

    if (dto.estGratuit !== undefined) {
      updatePayload.estGratuit = dto.estGratuit;
    }

    // ─────────────────────────────────────────
    // MISE À JOUR DE L'ENTITÉ
    // ─────────────────────────────────────────
    const updatedCours = existingCours.update(updatePayload);

    // ─────────────────────────────────────────
    // PERSISTANCE
    // ─────────────────────────────────────────
    const savedCours = await this.coursGateway.update(updatedCours);

    // Invalider le cache des cours pour refléter la mise à jour
    try {
      this.invalidateCoursCache?.();
    } catch (error: any) {
      console.warn("Erreur lors de l'invalidation du cache des cours:", error?.message);
    }

    // ─────────────────────────────────────────
    // RÉCUPÉRATION DU SUPPORT (optionnel)
    // ─────────────────────────────────────────
    let supportId: string | null = null;
    const support = await this.supportGateway.findByCoursId(savedCours.id);
    if (support) {
      supportId = support.id;
    }

    // ─────────────────────────────────────────
    // CONSTRUCTION DU RÉSULTAT
    // ─────────────────────────────────────────
    return {
      id: savedCours.id,
      moduleId: savedCours.moduleId,
      titre: savedCours.titre,
      titreMg: savedCours.titreMg,
      description: savedCours.description,
      descriptionMg: savedCours.descriptionMg,
      ordre: savedCours.ordre,
      dureeMinutes: savedCours.dureeMinutes,
      typeCours: savedCours.typeCours,
      resume: savedCours.resume,
      resumeMg: savedCours.resumeMg,
      estGratuit: savedCours.estGratuit,
      estDebloque: savedCours.estDebloque,
      vueCount: savedCours.vueCount,
      createdAt: savedCours.createdAt,
      updatedAt: savedCours.updatedAt,
      supportId,
    };
  }

  /**
   * Met à jour uniquement le statut de déblocage d'un cours
   */
  public async updateDebloque(coursId: string, estDebloque: boolean): Promise<UpdateCoursResult> {
    if (!coursId) {
      throw new Error("L'ID du cours est requis");
    }

    const existingCours = await this.coursGateway.findById(coursId);
    if (!existingCours) {
      throw new Error("Cours non trouvé");
    }

    // Mettre à jour manuellement le statut de déblocage
    await this.coursGateway.updateDebloque(coursId, estDebloque);
    
    // Récupérer le cours mis à jour
    const savedCours = await this.coursGateway.findById(coursId);
    if (!savedCours) {
      throw new Error("Cours non trouvé après mise à jour");
    }

    let supportId: string | null = null;
    const support = await this.supportGateway.findByCoursId(savedCours.id);
    if (support) {
      supportId = support.id;
    }

    return {
      id: savedCours.id,
      moduleId: savedCours.moduleId,
      titre: savedCours.titre,
      titreMg: savedCours.titreMg,
      description: savedCours.description,
      descriptionMg: savedCours.descriptionMg,
      ordre: savedCours.ordre,
      dureeMinutes: savedCours.dureeMinutes,
      typeCours: savedCours.typeCours,
      resume: savedCours.resume,
      resumeMg: savedCours.resumeMg,
      estGratuit: savedCours.estGratuit,
      estDebloque: savedCours.estDebloque,
      vueCount: savedCours.vueCount,
      createdAt: savedCours.createdAt,
      updatedAt: savedCours.updatedAt,
      supportId,
    };
  }
}