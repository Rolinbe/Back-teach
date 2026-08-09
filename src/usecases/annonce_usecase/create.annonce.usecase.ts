// src/usecases/annonce_usecase/create.annonce.usecase.ts

import type { AnnonceGateway, CreateAnnonceInput } from "../../domain/gateways/annonce.gateway.js";

export class CreateAnnonceUseCase {
  private constructor(private readonly annonceGateway: AnnonceGateway) {}

  public static create(annonceGateway: AnnonceGateway): CreateAnnonceUseCase {
    return new CreateAnnonceUseCase(annonceGateway);
  }

  public async execute(mentorId: string, input: CreateAnnonceInput) {
    if (!input.titre || !input.titre.trim()) {
      throw new Error("Le titre est requis");
    }
    if (!input.contenu || !input.contenu.trim()) {
      throw new Error("Le contenu est requis");
    }
    return this.annonceGateway.create(mentorId, {
      titre: input.titre.trim(),
      contenu: input.contenu.trim(),
      type: input.type || "ANNONCE",
      formationId: input.formationId ?? null,
      lien: input.lien?.trim() || null,
    });
  }
}
