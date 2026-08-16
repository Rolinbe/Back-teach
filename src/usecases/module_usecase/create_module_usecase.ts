// src/usecases/module_usecase/create.module.usecase.ts

import { Module } from "../../domain/entities/Module.js";
import type { ModuleGateway } from "../../domain/gateways/module.gateway.js";
import type { CreateModuleInputDTO, CreateModuleOutputDTO } from "../../domain/dtos/module.dtos.js";

export class CreateModuleUseCase {
  private constructor(private readonly moduleGateway: ModuleGateway) {}

  public static create(moduleGateway: ModuleGateway) {
    return new CreateModuleUseCase(moduleGateway);
  }

  public async execute(dto: CreateModuleInputDTO): Promise<CreateModuleOutputDTO> {
    // RG-MOD-001 : Titre valide
    if (!dto.titre || dto.titre.trim().length < 3) {
      throw new Error("Le titre du module doit contenir au moins 3 caractères");
    }

    // RG-MOD-002 : Ordre valide
    if (dto.ordre <= 0) {
      throw new Error("L'ordre du module doit être supérieur à 0");
    }

    // RG-MOD-003 : Durée valide
    if (dto.duree <= 0) {
      throw new Error("La durée du module doit être supérieure à 0");
    }

    // RG-MOD-004 : Durée maximale (10h = 600 min)
    if (dto.duree > 600) {
      throw new Error("Un module ne peut pas dépasser 600 minutes (10 heures)");
    }

    const module = Module.create({
      formationId: dto.formationId,
      titre: dto.titre,
      titreMg: dto.titreMg ?? null,
      description: dto.description,
      descriptionMg: dto.descriptionMg ?? null,
      ordre: dto.ordre,
      duree: dto.duree,
      image: dto.image,
      prerequisIds: dto.prerequisIds,
      estGratuit: dto.estGratuit,
      validationHumaine: dto.validationHumaine,
    });

    const saved = await this.moduleGateway.save(module);

    return {
      id: saved.id,
      formationId: saved.formationId,
      titre: saved.titre,
      titreMg: saved.titreMg,
      description: saved.description,
      descriptionMg: saved.descriptionMg,
      ordre: saved.ordre,
      duree: saved.duree,
      image: saved.image ?? null,
      prerequisIds: saved.prerequisIds,
      estGratuit: saved.estGratuit,
      validationHumaine: saved.validationHumaine,
      nombreCours: saved.nombreCours,
      createdAt: saved.createdAt,
    };
  }
}