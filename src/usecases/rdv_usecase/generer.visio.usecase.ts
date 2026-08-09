// src/usecases/rdv_usecase/generer.visio.usecase.ts

import type { RdvGateway } from "../../domain/gateways/rdv.gateway.js";

const STATUTS_BLOQUANTS = ["ANNULE", "EXPIRE", "TERMINE"];

export class GenererLienVisioUseCase {
  private constructor(private readonly rdvGateway: RdvGateway) {}

  public static create(rdvGateway: RdvGateway): GenererLienVisioUseCase {
    return new GenererLienVisioUseCase(rdvGateway);
  }

  public async execute(rdvId: string, actorId: string, role?: string) {
    if (!rdvId) {
      throw new Error("L'identifiant du rendez-vous est requis");
    }
    if (!actorId) {
      throw new Error("L'utilisateur est requis");
    }

    const rdv = await this.rdvGateway.findById(rdvId);
    if (!rdv) {
      throw new Error("Rendez-vous non trouvé");
    }
    const isAdmin = role === "ADMIN";
    if (rdv.mentorId !== actorId && !isAdmin) {
      throw new Error("Seul le mentor de ce rendez-vous peut générer le lien de visioconférence");
    }
    if (STATUTS_BLOQUANTS.includes(rdv.statut)) {
      throw new Error("Impossible de générer le lien : le rendez-vous est terminé ou annulé");
    }

    if (rdv.lienVisio) {
      return rdv.toPublic();
    }

    const avecVisio = rdv.genererLienVisio();
    const saved = await this.rdvGateway.updateVisio(rdvId, avecVisio.lienVisio!, rdv.mentorId);
    if (!saved) {
      throw new Error("Rendez-vous non trouvé");
    }
    return saved.toPublic();
  }
}
