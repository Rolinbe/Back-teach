// src/usecases/cours_usecase/detail.cours.usecase.ts

import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import type { SupportGateway } from "../../domain/gateways/support.gateway.js";
import type { Cours } from "../../domain/entities/Cours.js";
import type { Support } from "../../domain/entities/Support.js";
import { ACCESSLEVEL } from "../../shared/constant.js";
import { DetailCoursOptions, DetailCoursResult } from "../../domain/dtos/cours.dtos.js";


export class DetailCoursUseCase {
  private constructor(
    private readonly coursGateway: CoursGateway,
    private readonly supportGateway: SupportGateway
  ) {}

  public static create(
    coursGateway: CoursGateway,
    supportGateway: SupportGateway
  ) {
    return new DetailCoursUseCase(coursGateway, supportGateway);
  }

  public async execute(
    coursId: string,
    options: DetailCoursOptions = {}
  ): Promise<DetailCoursResult> {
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
    // RECHERCHE DU COURS
    // ─────────────────────────────────────────
    const cours = await this.coursGateway.findById(coursId);

    if (!cours) {
      throw new Error("Cours non trouvé");
    }

    // ─────────────────────────────────────────
    // RÉCUPÉRATION DU SUPPORT (optionnel)
    // ─────────────────────────────────────────
    let supportData: DetailCoursResult["support"] = null;

    if (options.includeSupport !== false) {
      const support = await this.supportGateway.findByCoursId(coursId);
      if (support) {
        supportData = {
          id: support.id,
          titre: support.titre,
          description: support.description,
          type: support.type,
          urlFichier: support.isStreamable ? support.urlFichier : "",
          mimeType: support.mimeType,
          tailleMo: support.tailleMo,
          dureeSecondes: support.dureeSecondes,
          isStreamable: support.isStreamable,
          isOfflineAllowed: support.isOfflineAllowed,
          accessLevel: support.accessLevel,
        };
      }
    }

    // ─────────────────────────────────────────
    // RÉCUPÉRATION DU MODULE ET DE LA FORMATION
    // ─────────────────────────────────────────
    // Note: Ces données devraient être récupérées via un repository dédié
    // Pour l'instant, on simule avec les données du cours
    
    const moduleData = {
      id: cours.moduleId,
      titre: "Module par défaut", // À remplacer par une vraie requête
      ordre: 1,
      formationId: "formation-id", // À remplacer
      formation: {
        id: "formation-id",
        titre: "Formation par défaut",
        volet: "FREELANCE",
        niveau: "DEBUTANT",
      },
    };

    // ─────────────────────────────────────────
    // RÉCUPÉRATION DE LA PROGRESSION (si userId fourni)
    // ─────────────────────────────────────────
    // CORRECTION 1: Utiliser 'undefined' pour les propriétés optionnelles
    // Ne pas inclure la propriété si elle n'existe pas
    let progressionData: DetailCoursResult["progression"] | undefined;

    if (options.userId) {
      // À implémenter : récupération de la progression depuis ProgressionGateway
      // progressionData = await this.progressionGateway.getCoursProgression(
      //   options.userId,
      //   coursId
      // );
      progressionData = undefined;
    }

    // ─────────────────────────────────────────
    // INCRÉMENTATION DU COMPTEUR DE VUES
    // ─────────────────────────────────────────
    // CORRECTION 2: Récupérer le compteur mis à jour sans modifier l'objet read-only
    let updatedVueCount = cours.vueCount;
    
    if (options.includeSupport !== false) {
      await this.coursGateway.incrementerVue(coursId);
      // Récupérer la valeur mise à jour depuis la base
      const updatedCours = await this.coursGateway.findById(coursId);
      if (updatedCours) {
        updatedVueCount = updatedCours.vueCount;
      }
    }

    // ─────────────────────────────────────────
    // CONSTRUCTION DU RÉSULTAT
    // ─────────────────────────────────────────
    // CORRECTION 1 (suite): Construire l'objet sans la propriété progression si undefined
    const result: DetailCoursResult = {
      id: cours.id,
      moduleId: cours.moduleId,
      titre: cours.titre,
      description: cours.description,
      ordre: cours.ordre,
      dureeMinutes: cours.dureeMinutes,
      typeCours: cours.typeCours,
      resume: cours.resume,
      estGratuit: cours.estGratuit,
      estDebloque: cours.estDebloque,
      vueCount: updatedVueCount, // Utiliser la valeur mise à jour
      createdAt: cours.createdAt,
      updatedAt: cours.updatedAt,
      support: supportData,
      module: moduleData,
    };

    // Ajouter progression uniquement si elle est définie
    if (progressionData !== undefined) {
      result.progression = progressionData;
    }

    return result;
  }

  /**
   * Récupère un cours avec son support (version publique, sans authentification)
   */
  public async executePublic(coursId: string): Promise<Omit<DetailCoursResult, "progression">> {
    const result = await this.execute(coursId, {
      includeSupport: true,
      includeModule: true,
      includeFormation: true,
    });

    // Ne pas inclure la progression dans la version publique
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { progression, ...publicResult } = result;
    return publicResult;
  }

  /**
   * Vérifie si un utilisateur peut accéder à un cours
   */
  public async canAccess(
    coursId: string,
    userId: string,
    userAccessLevel: string = "FREE"
  ): Promise<{
    accessible: boolean;
    reason?: string;
    cours?: DetailCoursResult;
  }> {
    try {
      const cours = await this.execute(coursId, {
        includeSupport: false,
        includeModule: true,
      });

      // RG-ACC-001 : Cours gratuit → accessible à tous
      if (cours.estGratuit) {
        return { accessible: true, cours };
      }

      // Vérification si le cours est débloqué pour l'utilisateur
      if (!cours.estDebloque) {
        // Vérifier si l'utilisateur a complété le cours précédent
        // Cette logique devrait être dans un service de progression
        return {
          accessible: false,
          reason: "Le cours n'est pas encore débloqué. Veuillez compléter le cours précédent.",
          cours,
        };
      }

      // Vérification du niveau d'accès pour le support
      if (cours.support) {
        const supportAccessLevel = cours.support.accessLevel;
        
        if (supportAccessLevel === "PREMIUM" && userAccessLevel !== "PREMIUM" && userAccessLevel !== "VIP") {
          return {
            accessible: false,
            reason: "Ce contenu nécessite un abonnement PREMIUM",
            cours,
          };
        }
        
        if (supportAccessLevel === "VIP" && userAccessLevel !== "VIP") {
          return {
            accessible: false,
            reason: "Ce contenu nécessite un abonnement VIP",
            cours,
          };
        }
      }

      return { accessible: true, cours };
    } catch (error: any) {
      return {
        accessible: false,
        reason: error.message || "Erreur lors de la vérification d'accès",
      };
    }
  }

  /**
   * Récupère le cours précédent dans le même module
   */
  public async getPreviousCours(
    moduleId: string,
    currentOrdre: number
  ): Promise<{ id: string; titre: string; ordre: number } | null> {
    const previousCours = await this.coursGateway.findPreviousCours(moduleId, currentOrdre);
    
    if (!previousCours) {
      return null;
    }

    return {
      id: previousCours.id,
      titre: previousCours.titre,
      ordre: previousCours.ordre,
    };
  }

  /**
   * Récupère le cours suivant dans le même module
   */
  public async getNextCours(
    moduleId: string,
    currentOrdre: number
  ): Promise<{ id: string; titre: string; ordre: number } | null> {
    const coursList = await this.coursGateway.findByModuleId(moduleId);
    
    const nextCours = coursList.find((c) => c.ordre === currentOrdre + 1);
    
    if (!nextCours) {
      return null;
    }

    return {
      id: nextCours.id,
      titre: nextCours.titre,
      ordre: nextCours.ordre,
    };
  }
}