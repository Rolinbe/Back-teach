// src/usecases/cours_usecase/create.cours.usecase.ts

import { Cours } from "../../domain/entities/Cours.js";
import type { CoursGateway } from "../../domain/gateways/cours.gateway.js";
import type { CreateCoursInputDTO, CreateCoursOutputDTO } from "../../domain/dtos/cours.dtos.js";

export class CreateCoursUseCase {
  private constructor(private readonly coursGateway: CoursGateway) {}

  public static create(coursGateway: CoursGateway) {
    return new CreateCoursUseCase(coursGateway);
  }

  public async execute(dto: CreateCoursInputDTO): Promise<CreateCoursOutputDTO> {
    // RG-TC-001 : Titre valide
    if (!dto.titre || dto.titre.trim().length < 3) {
      throw new Error("Le titre du cours doit contenir au moins 3 caractères");
    }

    // RG-TC-002 : Durée valide
    if (dto.dureeMinutes <= 0) {
      throw new Error("La durée du cours doit être supérieure à 0");
    }

    // RG-TC-003 : Durée maximale (3h = 180 min)
    if (dto.dureeMinutes > 180) {
      throw new Error("Un cours ne peut pas dépasser 180 minutes (3 heures)");
    }

    // RG-TC-004 : Type de cours valide
    const validTypes = ["THEORIQUE", "PRATIQUE", "QUIZ", "PROJET"];
    if (!validTypes.includes(dto.typeCours)) {
      throw new Error("Type de cours invalide");
    }

    const cours = Cours.create({
      moduleId: dto.moduleId,
      titre: dto.titre,
      description: dto.description,
      ordre: dto.ordre,
      dureeMinutes: dto.dureeMinutes,
      typeCours: dto.typeCours,
      resume: dto.resume,
      estGratuit: dto.estGratuit,
    });

    const saved = await this.coursGateway.save(cours);

    return {
      id: saved.id,
      moduleId: saved.moduleId,
      titre: saved.titre,
      description: saved.description,
      ordre: saved.ordre,
      dureeMinutes: saved.dureeMinutes,
      typeCours: saved.typeCours,
      resume: saved.resume,
      estGratuit: saved.estGratuit,
      estDebloque: saved.estDebloque,
      vueCount: saved.vueCount,
      supportId: null, // À mettre à jour après création du support
      createdAt: saved.createdAt,
    };
  }
}