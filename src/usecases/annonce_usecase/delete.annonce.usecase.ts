// src/usecases/annonce_usecase/delete.annonce.usecase.ts

import type { AnnonceGateway } from "../../domain/gateways/annonce.gateway.js";

export class DeleteAnnonceUseCase {
  private constructor(private readonly annonceGateway: AnnonceGateway) {}

  public static create(annonceGateway: AnnonceGateway): DeleteAnnonceUseCase {
    return new DeleteAnnonceUseCase(annonceGateway);
  }

  public async execute(actorId: string, annonceId: string) {
    return this.annonceGateway.delete(annonceId, actorId);
  }
}
