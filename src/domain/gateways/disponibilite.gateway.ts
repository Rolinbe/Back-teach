// src/domain/gateways/disponibilite.gateway.ts

export interface DisponibiliteDTO {
  id: string;
  mentorId: string;
  date: Date;
  heureDebut: string;
  heureFin: string;
  statut: string;
  createdAt: Date;
}

export interface CreateDisponibiliteInput {
  date: string;
  heureDebut: string;
  heureFin: string;
}

export interface DisponibiliteGateway {
  create(mentorId: string, input: CreateDisponibiliteInput): Promise<DisponibiliteDTO>;
  listByMentor(mentorId: string): Promise<DisponibiliteDTO[]>;
  listAvailableByMentor(mentorId: string): Promise<DisponibiliteDTO[]>;
  findById(id: string): Promise<DisponibiliteDTO | null>;
  delete(id: string, actorId: string): Promise<boolean>;
  occuper(id: string, statut: "OCCUPE" | "LIBRE"): Promise<DisponibiliteDTO | null>;
}
