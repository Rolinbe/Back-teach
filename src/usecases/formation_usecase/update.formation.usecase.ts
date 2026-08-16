// usecases/formation_usecase/update.formation.usecase.ts

import type { FormationGateway }
from "../../domain/gateways/formation.gateway.js";
import { UpdateFormationDTO } from "../../domain/dtos/formation.dtos.js";


import { Formation }
from "../../domain/entities/Formation.js";

export class UpdateFormationUseCase {

    private constructor(
        private readonly formationGateway: FormationGateway
    ) {}

    public static create(
        formationGateway: FormationGateway
    ) {
        return new UpdateFormationUseCase(
            formationGateway
        );
    }
  

    

  public async execute(dto: UpdateFormationDTO): Promise<Formation> {

  const formation = await this.formationGateway.findById(dto.formationId);

  if (!formation) {
    throw new Error("Formation introuvable");
  }

  const updateData: any = {};

  if (dto.titre !== undefined) {
    updateData.titre = dto.titre.trim();
  }

  if (dto.titreMg !== undefined) {
    updateData.titreMg = dto.titreMg?.trim() ?? null;
  }

  if (dto.description !== undefined) {
    updateData.description = dto.description.trim();
  }

  if (dto.descriptionMg !== undefined) {
    updateData.descriptionMg = dto.descriptionMg?.trim() ?? null;
  }

  if (dto.objectifs !== undefined) {
    updateData.objectifs = dto.objectifs;
  }

  if (dto.volet !== undefined) {
    updateData.volet = dto.volet;
  }

  if (dto.niveau !== undefined) {
    updateData.niveau = dto.niveau;
  }

  if (dto.dureeEstimee !== undefined) {
    updateData.dureeEstimee = dto.dureeEstimee;
  }

  if (dto.imageUrl !== undefined) {
    updateData.imageUrl = dto.imageUrl;
  }
  

  if (dto.previewUrl !== undefined) {
    updateData.previewUrl = dto.previewUrl;
  }

  const updatedFormation = formation.update(updateData);

  return this.formationGateway.update(updatedFormation);
}

 
}