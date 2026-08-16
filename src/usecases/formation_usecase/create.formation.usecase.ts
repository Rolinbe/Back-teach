// src/usecases/formation_usecase/create.formation.usecase.ts

import { Formation } from "../../domain/entities/Formation.js";
import type { FormationGateway } from "../../domain/gateways/formation.gateway.js";
import type {
  CreateFormationInputDTO,
  CreateFormationOutputDTO,
} from "../../domain/dtos/formation.dtos.js";

export class CreateFormationUseCase {
  private constructor(private readonly formationGateway: FormationGateway) {}

  public static create(formationGateway: FormationGateway) {
    return new CreateFormationUseCase(formationGateway);
  }

  public async execute(dto: CreateFormationInputDTO): Promise<CreateFormationOutputDTO> {
    // RG-FO-001 : Validation titre
    if (!dto.titre || dto.titre.trim().length < 3) {
      throw new Error("Le titre doit contenir au moins 3 caractères");
    }

    // RG-FO-002 : Validation description
    if (!dto.description || dto.description.trim().length < 10) {
      throw new Error("La description doit contenir au moins 10 caractères");
    }

    // RG-FO-003 : Validation objectifs
    if (!dto.objectifs || dto.objectifs.length === 0) {
      throw new Error("Au moins un objectif est requis");
    }

    // RG-FO-004 : Validation créateur
    if (!dto.createurId) {
      throw new Error("Créateur requis");
    }

    // Création de l'entité Formation (les règles RG-FO-005 à 013 sont dans l'entité)
    const formation = Formation.create({
      titre: dto.titre,
      titreMg: dto.titreMg ?? null,
      description: dto.description,
      descriptionMg: dto.descriptionMg ?? null,
      objectifs: dto.objectifs,
      volet: dto.volet,
      niveau: dto.niveau,
      dureeEstimee: dto.dureeEstimee,
      imageUrl: dto.imageUrl ?? null,
      previewUrl: dto.previewUrl ?? null,
      createurId: dto.createurId,
    });

    const saved = await this.formationGateway.save(formation);

    return {
      id: saved.id,
      titre: saved.titre,
      titreMg: saved.titreMg,
      description: saved.description,
      descriptionMg: saved.descriptionMg,
      objectifs: saved.objectifs,
      volet: saved.volet,
      niveau: saved.niveau,
      imageUrl: saved.imageUrl ?? null,
      nombreModules: saved.nombreModules,
      previewUrl: saved.previewUrl ?? null,
      statut: saved.statut,
      dureeEstimee: saved.dureeEstimee,
      createdAt: saved.createdAt,
    };
  }
}