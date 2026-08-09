// src/usecases/coach_usecase/apprenant.detail.usecase.ts

import type { CoachGateway } from "../../domain/gateways/coach.gateway.js";

export class ApprenantDetailUseCase {
  private constructor(private readonly coachGateway: CoachGateway) {}

  public static create(coachGateway: CoachGateway): ApprenantDetailUseCase {
    return new ApprenantDetailUseCase(coachGateway);
  }

  public async execute(coachId: string, apprenantId: string) {
    const apprenant = await this.coachGateway.getApprenant(coachId, apprenantId);
    if (!apprenant) {
      throw new Error("Apprenant introuvable ou non lié à ce coach");
    }

    return {
      id: apprenant.id,
      nom: apprenant.nom,
      prenom: apprenant.prenom,
      email: apprenant.email,
      volet: apprenant.volet,
      photoUrl: apprenant.photoUrl,
      bio: apprenant.bio,
      statut: apprenant.statut,
      niveauGlobal: apprenant.niveauGlobal,
      noteMoyenne: apprenant.noteMoyenne,
      derniereConnexion: apprenant.derniereConnexion ? apprenant.derniereConnexion.toISOString() : null,
      progressions: apprenant.progressions.map((p) => ({
        progressionId: p.progressionId,
        formationId: p.formationId,
        formationTitre: p.formationTitre,
        pourcentage: p.pourcentage,
        niveau: p.niveau,
        validationMentor: p.validationMentor,
        dateDerniereActivite: p.dateDerniereActivite ? p.dateDerniereActivite.toISOString() : null,
        tempsTotalPasse: p.tempsTotalPasse,
      })),
      consignes: apprenant.consignes.map((c) => ({
        id: c.id,
        titre: c.titre,
        description: c.description,
        date: c.date.toISOString(),
        type: c.type,
      })),
      feedbacks: apprenant.feedbacks.map((f) => ({
        id: f.id,
        contenu: f.contenu,
        formationId: f.formationId,
        formationTitre: f.formationTitre,
        createdAt: f.createdAt.toISOString(),
      })),
      quizs: apprenant.quizs.map((q) => ({
        id: q.id,
        quizId: q.quizId,
        quizTitre: q.quizTitre,
        formationId: q.formationId,
        formationTitre: q.formationTitre,
        score: q.score,
        maxScore: q.maxScore,
        pourcentage: q.pourcentage,
        reussi: q.reussi,
        nbTentative: q.nbTentative,
        date: q.date.toISOString(),
      })),
    };
  }
}
