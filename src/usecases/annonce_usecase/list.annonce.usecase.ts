// src/usecases/annonce_usecase/list.annonce.usecase.ts

import type { AnnonceGateway } from "../../domain/gateways/annonce.gateway.js";

export class ListAnnonceUseCase {
  private constructor(private readonly annonceGateway: AnnonceGateway) {}

  public static create(annonceGateway: AnnonceGateway): ListAnnonceUseCase {
    return new ListAnnonceUseCase(annonceGateway);
  }

  public async execute(userId: string, role: string) {
    if (role === "ABONNE") {
      return this.annonceGateway.listForApprenant(userId);
    }
    return this.annonceGateway.listByMentor(userId);
  }
}
