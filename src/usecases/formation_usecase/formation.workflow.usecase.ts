// src/usecases/formation_usecase/formation.workflow.usecase.ts

import type { FormationGateway } from "../../domain/gateways/formation.gateway.js";
import type { Formation } from "../../domain/entities/Formation.js";

export class FormationWorkflowUseCase {
  private constructor(
    private readonly formationGateway: FormationGateway
  ) {}

  public static create(formationGateway: FormationGateway) {
    return new FormationWorkflowUseCase(formationGateway);
  }

  private async load(id: string): Promise<Formation> {
    if (!id) {
      throw new Error("L'ID de la formation est requis");
    }
    const formation = await this.formationGateway.findById(id);
    if (!formation) {
      throw new Error("Formation introuvable");
    }
    return formation;
  }

  public async publish(id: string, validateurId: string): Promise<Formation> {
    const formation = await this.load(id);
    return this.formationGateway.update(formation.publier(validateurId));
  }

  public async requestRectification(id: string, raison?: string): Promise<Formation> {
    const formation = await this.load(id);
    return this.formationGateway.update(formation.demanderRectification(raison || "Demande de l'administrateur"));
  }

  public async reject(id: string, raison?: string): Promise<Formation> {
    const formation = await this.load(id);
    return this.formationGateway.update(formation.rejeter(raison || "Rejet administratif"));
  }

  public async setMaintenance(id: string): Promise<Formation> {
    const formation = await this.load(id);
    return this.formationGateway.update(formation.mettreEnMaintenance());
  }

  public async archive(id: string, raison?: string): Promise<Formation> {
    const formation = await this.load(id);
    return this.formationGateway.update(formation.archiver(raison || "Archivage administratif"));
  }

  public async restore(id: string): Promise<Formation> {
    const formation = await this.load(id);
    return this.formationGateway.update(formation.restaurer());
  }
}
