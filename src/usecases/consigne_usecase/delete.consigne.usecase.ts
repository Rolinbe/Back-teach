// src/usecases/consigne_usecase/delete.consigne.usecase.ts

import type { ConsigneGateway } from "../../domain/gateways/consigne.gateway.js";

export class DeleteConsigneUseCase {
  private constructor(private readonly consigneGateway: ConsigneGateway) {}

  public static create(consigneGateway: ConsigneGateway): DeleteConsigneUseCase {
    return new DeleteConsigneUseCase(consigneGateway);
  }

  public async execute(id: string, mentorId: string): Promise<{ id: string }> {
    const deleted = await this.consigneGateway.deleteById(id, mentorId);
    if (!deleted) {
      throw new Error("Consigne non trouvée");
    }
    return { id: deleted.id };
  }
}
