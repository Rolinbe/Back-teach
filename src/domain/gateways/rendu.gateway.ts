// src/domain/gateways/rendu.gateway.ts

export interface RenduDTO {
  id: string;
  titre: string;
  description: string | null;
  lien: string | null;
  apprenantId: string;
  mentorId: string;
  consigneId: string | null;
  formationId: string | null;
  statut: string;
  note: number | null;
  feedback: string | null;
  dateSoumission: Date;
  dateCorrection: Date | null;
  createdAt: Date;
  updatedAt: Date;
  apprenantNom: string | null;
  mentorNom: string | null;
  consigneTitre: string | null;
  formationTitre: string | null;
}

export interface CreateRenduInput {
  titre: string;
  description?: string | null;
  lien?: string | null;
  apprenantId: string;
  mentorId: string;
  consigneId?: string | null;
  formationId?: string | null;
}

export interface RenduGateway {
  create(input: CreateRenduInput): Promise<RenduDTO>;
  findById(id: string): Promise<RenduDTO | null>;
  listForApprenant(apprenantId: string): Promise<RenduDTO[]>;
  listForMentor(mentorId: string): Promise<RenduDTO[]>;
  corriger(
    id: string,
    actorId: string,
    data: { note: number; feedback: string }
  ): Promise<RenduDTO | null>;
}
