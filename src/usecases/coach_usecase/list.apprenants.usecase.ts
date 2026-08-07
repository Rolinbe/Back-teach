// src/usecases/coach_usecase/list.apprenants.usecase.ts

import type { CoachGateway } from "../../domain/gateways/coach.gateway.js";

export class ListApprenantsUseCase {
  private constructor(private readonly coachGateway: CoachGateway) {}

  public static create(coachGateway: CoachGateway): ListApprenantsUseCase {
    return new ListApprenantsUseCase(coachGateway);
  }

  public async execute(coachId: string) {
    const apprenants = await this.coachGateway.listApprenants(coachId);
    return apprenants.map((a) => ({
      id: a.id,
      nom: a.nom,
      prenom: a.prenom,
      email: a.email,
      volet: a.volet,
      photoUrl: a.photoUrl,
      statut: a.statut,
      niveauGlobal: a.niveauGlobal,
      noteMoyenne: a.noteMoyenne,
      derniereConnexion: a.derniereConnexion ? a.derniereConnexion.toISOString() : null,
      dateDerniereActivite: a.dateDerniereActivite ? a.dateDerniereActivite.toISOString() : null,
      nbFormations: a.nbFormations,
      progressionMoyenne: a.progressionMoyenne,
      nbConsignes: a.nbConsignes,
      nbFeedbacks: a.nbFeedbacks,
    }));
  }
}
