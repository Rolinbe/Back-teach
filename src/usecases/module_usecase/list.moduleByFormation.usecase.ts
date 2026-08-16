// src/usecases/module_usecase/list.modules.by.formation.usecase.ts

import type { ModuleGateway } from "../../domain/gateways/module.gateway.js";
import type { FormationGateway } from "../../domain/gateways/formation.gateway.js";

export interface ModulePublicDTO {
  id: string;
  titre: string;
  titreMg: string | null;
  description: string | null;
  descriptionMg: string | null;
  ordre: number;
  duree: number;
  image: string | null;
  estGratuit: boolean;
  nombreCours: number;
  prerequisIds: string[];
}

export interface ListModulesByFormationOutputDTO {
  formationId: string;
  formationTitre: string;
  modules: ModulePublicDTO[];
  total: number;
}

export class ListModulesByFormationUseCase {
  private constructor(
    private readonly moduleGateway: ModuleGateway,
    private readonly formationGateway: FormationGateway
  ) {}

  public static create(
    moduleGateway: ModuleGateway,
    formationGateway: FormationGateway
  ): ListModulesByFormationUseCase {
    return new ListModulesByFormationUseCase(moduleGateway, formationGateway);
  }

  public async execute(formationId: string, userId?: string): Promise<ListModulesByFormationOutputDTO> {
    // Vérifier que la formation existe
    const formation = await this.formationGateway.findById(formationId);
    if (!formation) {
      throw new Error("Formation non trouvée");
    }

    // Récupérer les modules de la formation
    const modules = await this.moduleGateway.findByFormationId(formationId);

    // Trier par ordre
    const sortedModules = [...modules].sort((a, b) => a.ordre - b.ordre);

    // Transformer en DTO public
    const modulesDTO: ModulePublicDTO[] = sortedModules.map((module) => ({
      id: module.id,
      titre: module.titre,
      titreMg: module.titreMg ?? null,
      description: module.description ??null,
      descriptionMg: module.descriptionMg ?? null,
      ordre: module.ordre,
      duree: module.duree,
      image: module.image ??null,
      estGratuit: module.estGratuit,
      nombreCours: module.nombreCours,
      prerequisIds: module.prerequisIds
    }));

    return {
      formationId: formation.id,
      formationTitre: formation.titre,
      modules: modulesDTO,
      total: modulesDTO.length
    };
  }
}