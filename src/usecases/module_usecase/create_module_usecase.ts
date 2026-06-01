// usecases/module_usecase/create.module.usecase.ts


import type { CreateModuleDTO } from "../../domain/dtos/module.dtos.js";

import { Module } from "../../domain/entities/Module.js";
import { ModuleGateway } from "../../domain/gateways/module.gateway.js";

export class CreateModuleUseCase {

  private constructor(
    private readonly moduleGateway: ModuleGateway
  ) {}

  public static create(moduleGateway: ModuleGateway) {
    return new CreateModuleUseCase(moduleGateway);
  }

  public async execute(dto: CreateModuleDTO): Promise<Module> {



    if(!dto.formationId){
           throw new Error("identifiant invalide");
    }

    // 1. Création domaine (validation métier inside entity)
    const module = Module.create({
      formationId: dto.formationId,
      titre: dto.titre,
      description: dto.description,
      ordre: dto.ordre,
      duree: dto.duree,
      image: dto.image ?? null,
      tuto: dto.tuto ?? null,
      prerequisIds: dto.prerequisIds,
      estGratuit: dto.estGratuit
    });

    // 2. Persistence
    return await this.moduleGateway.create(module);
  }
}