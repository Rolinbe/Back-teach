// src/usecases/cours_usecase/detail.cours.usecase.ts

import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import type { SupportGateway } from "../../domain/gateways/support.gateway.js";
import type { Cours } from "../../domain/entities/Cours.js";
import type { Support } from "../../domain/entities/Support.js";
import { ACCESSLEVEL } from "../../shared/constant.js";
import { DetailCoursOptions, DetailCoursResult } from "../../domain/dtos/cours.dtos.js";
import { ModuleGateway } from "../../domain/gateways/module.gateway.js";
import { FormationGateway } from "../../domain/gateways/formation.gateway.js";


export class DetailCoursUseCase {
  private constructor(
    private readonly coursGateway: CoursGateway,
    private readonly moduleGateway: ModuleGateway,
    private readonly formationGateway: FormationGateway
  ) {}

  public static create(
    coursGateway: CoursGateway,
    moduleGateway: ModuleGateway,
    formationGateway: FormationGateway
  ) {
    return new DetailCoursUseCase(coursGateway, moduleGateway, formationGateway);
  }

  public async execute(
    coursId: string,
    options: DetailCoursOptions = {}
  ): Promise<DetailCoursResult> {
    // Validation
    if (!coursId) {
      throw new Error("L'ID du cours est requis");
    }

    // Récupération du cours
    const cours = await this.coursGateway.findById(coursId);
    if (!cours) {
      throw new Error("Cours non trouvé");
    }

    // ✅ Récupération du module depuis la base de données
    let moduleData = null;
    if (options.includeModule !== false) {
      const module = await this.moduleGateway.findById(cours.moduleId);
      if (module) {
        // ✅ Récupération de la formation depuis la base de données
        let formationData = null;
        if (options.includeFormation !== false) {
          const formation = await this.formationGateway.findById(module.formationId);
          if (formation) {
            formationData = {
              id: formation.id,
              titre: formation.titre,
              volet: formation.volet,
              niveau: formation.niveau,
            };
          }
        }

        moduleData = {
          id: module.id,
          titre: module.titre,
          ordre: module.ordre,
          formationId: module.formationId,
          formation: formationData,
        };
      }
    }

    // Récupération du support
    let supportData: DetailCoursResult["support"] = null;
    if (options.includeSupport !== false && cours.support) {
      const support = cours.support;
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

    // Incrémentation du compteur de vues
    let updatedVueCount = cours.vueCount;
    await this.coursGateway.incrementerVue(coursId);
    const updatedCours = await this.coursGateway.findById(coursId);
    if (updatedCours) {
      updatedVueCount = updatedCours.vueCount;
    }

    // Construction du résultat final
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
      vueCount: updatedVueCount,
      createdAt: cours.createdAt,
      updatedAt: cours.updatedAt,
      support: supportData,
      module: moduleData,
    };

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