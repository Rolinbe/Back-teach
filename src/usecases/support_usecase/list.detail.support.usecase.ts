// src/usecases/support_usecase/detail.support.usecase.ts


import type { SupportGateway } from "../../domain/gateways/support.gateway.js";
import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import type { AccessLevel } from "../../shared/constant.js";
import { DetailSupportResult } from "../../domain/dtos/support.dtos.js";


export interface DetailSupportOptions {
  includeCours?: boolean;
  includeModule?: boolean;
  includeFormation?: boolean;
  userId?: string;
  userAccessLevel?: AccessLevel;
}

export class DetailSupportUseCase {
  private constructor(
    private readonly supportGateway: SupportGateway,
    private readonly coursGateway: CoursGateway
  ) {}

  public static create(
    supportGateway: SupportGateway,
    coursGateway: CoursGateway
  ) {
    return new DetailSupportUseCase(supportGateway, coursGateway);
  }

  public async execute(
    supportId: string,
    options: DetailSupportOptions = {}
  ): Promise<DetailSupportResult> {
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
    // RECHERCHE DU SUPPORT
    // ─────────────────────────────────────────
    const support = await this.supportGateway.findById(supportId);

    if (!support) {
      throw new Error("Support non trouvé");
    }

    // ─────────────────────────────────────────
    // VÉRIFICATION D'ACCÈS (si userAccessLevel fourni)
    // ─────────────────────────────────────────
    if (options.userAccessLevel && !support.canAccess(options.userAccessLevel)) {
      throw new Error("Accès non autorisé à ce support");
    }

    // ─────────────────────────────────────────
    // CONSTRUCTION DU RÉSULTAT DE BASE
    // ─────────────────────────────────────────
    const result: DetailSupportResult = {
      id: support.id,
      coursId: support.coursId,
      titre: support.titre,
      description: support.description,
      type: support.type,
      urlFichier: support.isStreamable ? support.urlFichier : "",
      mimeType: support.mimeType,
      tailleMo: support.tailleMo,
      dureeSecondes: support.dureeSecondes,
      ordre: support.ordre,
      isStreamable: support.isStreamable,
      isOfflineAllowed: support.isOfflineAllowed,
      accessLevel: support.accessLevel,
      status: support.status,
      version: support.version,
      createdAt: support.createdAt,
      updatedAt: support.updatedAt,
    };

    // ─────────────────────────────────────────
    // INCLURE LES INFORMATIONS DU COURS (optionnel)
    // ─────────────────────────────────────────
    if (options.includeCours) {
      const cours = await this.coursGateway.findById(support.coursId);
      
      if (cours) {
        result.cours = {
          id: cours.id,
          titre: cours.titre,
          typeCours: cours.typeCours,
          ordre: cours.ordre,
          dureeMinutes: cours.dureeMinutes,
          moduleId: cours.moduleId,
        };

        // ─────────────────────────────────────────
        // INCLURE LES INFORMATIONS DU MODULE (optionnel)
        // ─────────────────────────────────────────
        if (options.includeModule && result.cours) {
          // Ici, vous devriez avoir un ModuleGateway pour récupérer les infos du module
          // Pour l'instant, on laisse la structure vide
          result.cours.module = {
            id: cours.moduleId,
            titre: "Module", // À remplacer par une vraie requête
            ordre: 1,
            formationId: "formation-id", // À remplacer
          };

          // ─────────────────────────────────────────
          // INCLURE LES INFORMATIONS DE LA FORMATION (optionnel)
          // ─────────────────────────────────────────
          if (options.includeFormation && result.cours.module) {
            result.cours.module.formation = {
              id: "formation-id", // À remplacer
              titre: "Formation", // À remplacer
              volet: "FREELANCE", // À remplacer
            };
          }
        }
      }
    }

    return result;
  }

  /**
   * Récupère un support avec son cours (version publique, sans vérification d'accès)
   */
  public async executePublic(supportId: string): Promise<DetailSupportResult> {
    return this.execute(supportId, {
      includeCours: true,
      includeModule: false,
      includeFormation: false,
    });
  }

  /**
   * Récupère un support et vérifie si l'utilisateur peut y accéder
   */
  public async canAccess(
    supportId: string,
    userAccessLevel: AccessLevel
  ): Promise<{
    accessible: boolean;
    reason?: string;
    support?: DetailSupportResult;
  }> {
    try {
      const support = await this.execute(supportId, {
        includeCours: false,
      });

      if (support.status !== "PUBLIE") {
        return {
          accessible: false,
          reason: "Ce support n'est pas disponible",
        };
      }

      const accessLevelMap: Record<string, number> = {
        FREE: 0,
        PREMIUM: 1,
        VIP: 2,
      };

      const userLevel = accessLevelMap[userAccessLevel] ?? 0;
      const supportLevel = accessLevelMap[support.accessLevel] ?? 0;

      if (userLevel < supportLevel) {
        return {
          accessible: false,
          reason: `Ce contenu nécessite un abonnement ${support.accessLevel}`,
          support,
        };
      }

      return { accessible: true, support };
    } catch (error: any) {
      return {
        accessible: false,
        reason: error.message || "Erreur lors de la vérification d'accès",
      };
    }
  }

  /**
   * Récupère l'URL sécurisée pour le streaming
   */
  public async getSecureStreamUrl(supportId: string): Promise<string> {
    const support = await this.supportGateway.findById(supportId);

    if (!support) {
      throw new Error("Support non trouvé");
    }

    if (!support.isStreamable) {
      throw new Error("Ce support n'est pas streamable");
    }

    return support.getSecureUrl();
  }
}