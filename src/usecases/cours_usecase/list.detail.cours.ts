// src/usecases/cours_usecase/detail.cours.usecase.ts

import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import type { DetailCoursOptions, DetailCoursResult, SupportInCoursDTO } from "../../domain/dtos/cours.dtos.js";
import { ModuleGateway } from "../../domain/gateways/module.gateway.js";
import { FormationGateway } from "../../domain/gateways/formation.gateway.js";
import { CoursUnlockService } from "./cours.unlock.service.js";
import { isMediaType, signMediaUrl } from "../../infrastructure/cloudinary/media-url.js";

export class DetailCoursUseCase {
  private constructor(
    private readonly coursGateway: CoursGateway,
    private readonly moduleGateway: ModuleGateway,
    private readonly formationGateway: FormationGateway,
    private readonly unlockService: CoursUnlockService
  ) {}

  public static create(
    coursGateway: CoursGateway,
    moduleGateway: ModuleGateway,
    formationGateway: FormationGateway,
    unlockService: CoursUnlockService
  ) {
    return new DetailCoursUseCase(coursGateway, moduleGateway, formationGateway, unlockService);
  }

  public async execute(
    coursId: string,
    options: DetailCoursOptions = {}
  ): Promise<DetailCoursResult> {
    // Validation
    if (!coursId) {
      throw new Error("L'ID du cours est requis");
    }

    // Récupération du cours avec ses supports
    const cours = await this.coursGateway.findByIdWithSupports(coursId);
    if (!cours) {
      throw new Error("Cours non trouvé");
    }

    // ✅ Récupération des supports (tableau pour 1:N)
    let supportsData: SupportInCoursDTO[] = [];
    if (options.includeSupports !== false && cours.supports && cours.supports.length > 0) {
      // Les types destinés à être affichés/consultés (PDF, texte, slides, image...)
      // doivent toujours exposer leur URL pour la lecture inline.
      const displayTypes = ["PDF", "TEXTE", "SLIDES", "IMAGE", "PPT", "PPTX"];

      // Lecture vidéo/audio : positions sauvegardées pour l'utilisateur connecté
      const supportsProg = options.userId
        ? await this.coursGateway.getSupportsProgressions(coursId, options.userId)
        : {};

      supportsData = cours.supports.map((support) => {
        const media = isMediaType(support.type);
        const prog = supportsProg[support.id];
        return {
          id: support.id,
          titre: support.titre,
          titreMg: support.titreMg,
          description: support.description,
          descriptionMg: support.descriptionMg,
          type: support.type,
          urlFichier:
            support.isStreamable || displayTypes.includes(support.type)
              ? media
                ? signMediaUrl(support.urlFichier) ?? support.urlFichier
                : support.urlFichier
              : "",
          mimeType: support.mimeType,
          tailleMo: support.tailleMo,
          dureeSecondes: support.dureeSecondes,
          ordre: support.ordre,
          isStreamable: support.isStreamable,
          isOfflineAllowed: support.isOfflineAllowed,
          accessLevel: "FREE",
          positionSecondes: prog?.positionSecondes ?? null,
          termine: prog?.termine ?? null,
        };
      });
    }

    // Récupération du module
    let moduleData = null;
    if (options.includeModule !== false) {
      const module = await this.moduleGateway.findById(cours.moduleId);
      if (module) {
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
          titreMg: module.titreMg,
          ordre: module.ordre,
          formationId: module.formationId,
          formation: formationData,
        };
      }
    }

    // Incrémentation du compteur de vues
    let updatedVueCount = cours.vueCount;
    await this.coursGateway.incrementerVue(coursId);
    const updatedCours = await this.coursGateway.findByIdWithSupports(coursId);
    if (updatedCours) {
      updatedVueCount = updatedCours.vueCount;
    }

    // État de lecture pour l'utilisateur connecté
    const lu = options.userId
      ? await this.coursGateway.estCoursLu(coursId, options.userId)
      : false;

    // Déblocage séquentiel calculé pour l'utilisateur connecté
    const estDebloque = (
      await this.unlockService.statutDebloquage(cours, options.userId)
    ).debloque;

    // Construction du résultat final
    const result: DetailCoursResult = {
      id: cours.id,
      moduleId: cours.moduleId,
      titre: cours.titre,
      titreMg: cours.titreMg,
      description: cours.description,
      descriptionMg: cours.descriptionMg,
      ordre: cours.ordre,
      dureeMinutes: cours.dureeMinutes,
      typeCours: cours.typeCours,
      resume: cours.resume,
      resumeMg: cours.resumeMg,
      estGratuit: cours.estGratuit,
      estDebloque,
      vueCount: updatedVueCount,
      createdAt: cours.createdAt,
      updatedAt: cours.updatedAt,
      supports: supportsData,  // ✅ Tableau de supports
      module: moduleData,
      lu,
    };

    return result;
  }

  public async executePublic(coursId: string): Promise<DetailCoursResult> {
    return this.execute(coursId, {
      includeSupports: true,
      includeModule: true,
      includeFormation: true,
    });
  }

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
      const coursEntity = await this.coursGateway.findByIdWithSupports(coursId);
      if (!coursEntity) {
        throw new Error("Cours non trouvé");
      }

      const statut = await this.unlockService.statutDebloquage(coursEntity, userId);

      if (!statut.debloque) {
        return {
          accessible: false,
          ...(statut.raison ? { reason: statut.raison } : {}),
          cours: await this.execute(coursId, {
            includeSupports: true,
            includeModule: true,
            userId,
          }),
        };
      }

      return {
        accessible: true,
        cours: await this.execute(coursId, {
          includeSupports: true,
          includeModule: true,
          userId,
        }),
      };
    } catch (error: any) {
      return {
        accessible: false,
        reason: error.message || "Erreur lors de la vérification d'accès",
      };
    }
  }

  public async getPreviousCours(
    moduleId: string,
    currentOrdre: number
  ): Promise<{ id: string; titre: string; ordre: number } | null> {
    const previousCours = await this.coursGateway.findPreviousCours(moduleId, currentOrdre);
    if (!previousCours) return null;
    return {
      id: previousCours.id,
      titre: previousCours.titre,
      ordre: previousCours.ordre,
    };
  }

  public async getNextCours(
    moduleId: string,
    currentOrdre: number
  ): Promise<{ id: string; titre: string; ordre: number } | null> {
    const coursList = await this.coursGateway.findByModuleId(moduleId);
    const nextCours = coursList.find((c) => c.ordre === currentOrdre + 1);
    if (!nextCours) return null;
    return {
      id: nextCours.id,
      titre: nextCours.titre,
      ordre: nextCours.ordre,
    };
  }
}