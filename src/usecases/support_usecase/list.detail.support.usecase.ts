// src/usecases/support_usecase/detail.support.usecase.ts

import type { SupportGateway } from "../../domain/gateways/support.gateway.js";
import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import type { ModuleGateway } from "../../domain/gateways/module.gateway.js";

import type { FormationGateway } from "../../domain/gateways/formation.gateway.js";
import type { AccessLevel } from "../../shared/constant.js";
import { CoursUnlockService } from "../cours_usecase/cours.unlock.service.js";

export interface DetailSupportResult {
  id: string;
  coursId: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  type: string;
  urlFichier: string;
  mimeType: string | null;
  tailleMo: number | null;
  dureeSecondes: number | null;
  ordre: number;
  isStreamable: boolean;
  isOfflineAllowed: boolean;
  accessLevel: string;
  status: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  cours?: {
    id: string;
    titre: string;
    titreMg: string | null;
    typeCours: string;
    ordre: number;
    dureeMinutes: number;
    moduleId: string;
    module?: {
      id: string;
      titre: string;
      titreMg: string | null;
      ordre: number;
      formationId: string;
      formation?: {
        id: string;
        titre: string;
        volet: string;
        niveau: string;
      };
    };
  };
}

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
    private readonly coursGateway: CoursGateway,
    private readonly moduleGateway: ModuleGateway,
    private readonly formationGateway: FormationGateway,
    private readonly unlockService: CoursUnlockService
  ) {}

  public static create(
    supportGateway: SupportGateway,
    coursGateway: CoursGateway,
    moduleGateway: ModuleGateway,
    formationGateway: FormationGateway,
    unlockService: CoursUnlockService
  ) {
    return new DetailSupportUseCase(supportGateway, coursGateway, moduleGateway, formationGateway, unlockService);
  }

  public async execute(
    supportId: string,
    options: DetailSupportOptions = {}
  ): Promise<DetailSupportResult> {
    // Validation
    if (!supportId) {
      throw new Error("L'ID du support est requis");
    }

    // Récupération du support
    const support = await this.supportGateway.findById(supportId);
    if (!support) {
      throw new Error("Support non trouvé");
    }

    // Vérification d'accès
    if (options.userAccessLevel && !support.canAccess(options.userAccessLevel)) {
      throw new Error("Accès non autorisé à ce support");
    }

    // Construction du résultat de base
    const result: DetailSupportResult = {
      id: support.id,
      coursId: support.coursId,
      titre: support.titre,
      titreMg: support.titreMg,
      description: support.description,
      descriptionMg: support.descriptionMg,
      type: support.type,
      urlFichier: support.isStreamable ? support.urlFichier : "",
      mimeType: support.mimeType,
      tailleMo: support.tailleMo,
      dureeSecondes: support.dureeSecondes,
      ordre: support.ordre,
      isStreamable: support.isStreamable,
      isOfflineAllowed: support.isOfflineAllowed,
      accessLevel: "FREE",
      status: support.status,
      version: support.version,
      createdAt: support.createdAt,
      updatedAt: support.updatedAt,
    };

    // Inclure les informations du cours
    if (options.includeCours) {
      const cours = await this.coursGateway.findById(support.coursId);
      if (cours) {
        result.cours = {
          id: cours.id,
          titre: cours.titre,
          titreMg: cours.titreMg,
          typeCours: cours.typeCours,
          ordre: cours.ordre,
          dureeMinutes: cours.dureeMinutes,
          moduleId: cours.moduleId,
        };

        // Inclure les informations du module
        if (options.includeModule) {
          const module = await this.moduleGateway.findById(cours.moduleId);
          if (module) {
            result.cours.module = {
              id: module.id,
              titre: module.titre,
              titreMg: module.titreMg,
              ordre: module.ordre,
              formationId: module.formationId,
            };

            // Inclure les informations de la formation
            if (options.includeFormation) {
              const formation = await this.formationGateway.findById(module.formationId);
              if (formation) {
                result.cours.module.formation = {
                  id: formation.id,
                  titre: formation.titre,
                  volet: formation.volet,
                  niveau: formation.niveau,
                };
              }
            }
          }
        }
      }
    }

    return result;
  }

  public async executePublic(supportId: string): Promise<DetailSupportResult> {
    return this.execute(supportId, {
      includeCours: true,
      includeModule: false,
      includeFormation: false,
    });
  }

  public async canAccess(
    supportId: string,
    userId?: string,
    userAccessLevel: AccessLevel = "FREE"
  ): Promise<{
    accessible: boolean;
    reason?: string;
    support?: DetailSupportResult;
  }> {
    try {
      const support = await this.execute(supportId, { includeCours: false });

      if (support.status !== "PUBLIE") {
        return {
          accessible: false,
          reason: "Ce support n'est pas disponible",
        };
      }

      // Déblocage séquentiel du cours parent
      const cours = await this.coursGateway.findById(support.coursId);
      if (cours) {
        const statut = await this.unlockService.statutDebloquage(cours, userId);
        if (!statut.debloque) {
          return {
            accessible: false,
            ...(statut.raison ? { reason: statut.raison } : {}),
            support,
          };
        }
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