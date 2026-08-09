// src/usecases/disponibilite_usecase/create.disponibilite.usecase.ts

import type {
  CreateDisponibiliteInput,
  DisponibiliteGateway,
} from "../../domain/gateways/disponibilite.gateway.js";

export class CreateDisponibiliteUseCase {
  private constructor(private readonly disponibiliteGateway: DisponibiliteGateway) {}

  public static create(disponibiliteGateway: DisponibiliteGateway): CreateDisponibiliteUseCase {
    return new CreateDisponibiliteUseCase(disponibiliteGateway);
  }

  public async execute(mentorId: string, input: CreateDisponibiliteInput) {
    if (!input.date) {
      throw new Error("La date est requise");
    }
    if (!input.heureDebut || !input.heureFin) {
      throw new Error("Les heures de début et de fin sont requises");
    }
    if (input.heureFin <= input.heureDebut) {
      throw new Error("L'heure de fin doit être postérieure à l'heure de début");
    }
    return this.disponibiliteGateway.create(mentorId, {
      date: input.date,
      heureDebut: input.heureDebut,
      heureFin: input.heureFin,
    });
  }
}
