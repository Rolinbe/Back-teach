import { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import { ModuleGateway } from "../../domain/gateways/module.gateway.js";
import { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { ProgressionGateway } from "../../domain/gateways/progression.gateway.js";

export interface CoursUnlockInput {
  id: string;
  moduleId: string;
  estGratuit: boolean;
  estDebloque: boolean;
}

export interface StatutDebloquage {
  debloque: boolean;
  raison?: string;
}

export class CoursUnlockService {
  private constructor(
    private readonly coursGateway: CoursGateway,
    private readonly moduleGateway: ModuleGateway,
    private readonly enrollmentGateway: EnrollmentGateway,
    private readonly progressionGateway?: ProgressionGateway
  ) {}

  public static create(
    coursGateway: CoursGateway,
    moduleGateway: ModuleGateway,
    enrollmentGateway: EnrollmentGateway,
    progressionGateway?: ProgressionGateway
  ) {
    return new CoursUnlockService(
      coursGateway,
      moduleGateway,
      enrollmentGateway,
      progressionGateway
    );
  }

  public async statutDebloquage(
    cours: CoursUnlockInput,
    userId?: string
  ): Promise<StatutDebloquage> {
    if (cours.estGratuit || cours.estDebloque) {
      return { debloque: true };
    }

    if (!userId) {
      return { debloque: false, raison: "Connectez-vous pour accéder aux cours" };
    }

    const module = await this.moduleGateway.findById(cours.moduleId);
    if (!module) {
      return { debloque: false, raison: "Cours non trouvé" };
    }
    const formationId = module.formationId;

    if (!(await this.enrollmentGateway.isEnrolled(userId, formationId))) {
      return {
        debloque: false,
        raison: "Inscrivez-vous à la formation pour accéder aux cours",
      };
    }

    const modules = await this.moduleGateway.findByFormationId(formationId);
    const sequence: { id: string; moduleId: string; moduleOrdre: number; coursOrdre: number }[] = [];
    for (const m of modules) {
      const coursList = await this.coursGateway.findByModuleId(m.id);
      for (const c of coursList) {
        sequence.push({ id: c.id, moduleId: m.id, moduleOrdre: m.ordre, coursOrdre: c.ordre });
      }
    }
    sequence.sort((a, b) => a.moduleOrdre - b.moduleOrdre || a.coursOrdre - b.coursOrdre);

    const index = sequence.findIndex((s) => s.id === cours.id);
    if (index < 0) {
      return { debloque: false, raison: "Cours non trouvé dans la formation" };
    }

    if (index === 0) {
      return { debloque: true };
    }

    // ── Lot A : blocage/déblocage au niveau du MODULE précédent ──
    const modulesTries = [...modules].sort((a, b) => a.ordre - b.ordre);
    const moduleIndex = modulesTries.findIndex((m) => m.id === cours.moduleId);
    if (moduleIndex > 0 && this.progressionGateway) {
      const precedentModuleId = modulesTries[moduleIndex - 1]?.id;
      if (precedentModuleId) {
        const etats = await this.progressionGateway.getModuleEtats(userId, formationId);
        const precedent = etats.modules.find((m) => m.moduleId === precedentModuleId);
        if (precedent && precedent.etat !== "TERMINE") {
          if (precedent.etat === "EN_ATTENTE_VALIDATION") {
            return {
              debloque: false,
              raison: "Le module précédent est en attente de validation par ton mentor",
            };
          }
          if (precedent.etat === "BLOQUE") {
            return {
              debloque: false,
              raison: "Le module précédent est bloqué — réussis son quiz (score ≥ seuil) pour continuer",
            };
          }
          return {
            debloque: false,
            raison: "Termine le module précédent pour débloquer celui-ci",
          };
        }
      }
    }

    // ── Désérialisation séquentielle des cours dans le module courant ──
    const precedent = sequence[index - 1];
    if (!precedent) {
      return { debloque: false, raison: "Cours non trouvé dans la formation" };
    }
    if (precedent.moduleId === cours.moduleId) {
      const precedentLu = await this.coursGateway.estCoursLu(precedent.id, userId);
      if (precedentLu) {
        return { debloque: true };
      }
      return {
        debloque: false,
        raison: "Complétez le cours précédent pour débloquer celui-ci",
      };
    }

    return { debloque: true };
  }
}
