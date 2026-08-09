// src/domain/gateways/annonce.gateway.ts

export interface AnnonceDTO {
  id: string;
  mentorId: string;
  mentorNom: string;
  formationId: string | null;
  formationTitre: string | null;
  titre: string;
  contenu: string;
  type: string;
  lien: string | null;
  createdAt: Date;
}

export interface CreateAnnonceInput {
  titre: string;
  contenu: string;
  type: string;
  formationId?: string | null;
  lien?: string | null;
}

export interface AnnonceGateway {
  create(mentorId: string, input: CreateAnnonceInput): Promise<AnnonceDTO>;
  listByMentor(mentorId: string): Promise<AnnonceDTO[]>;
  listForApprenant(apprenantId: string): Promise<AnnonceDTO[]>;
  findById(id: string): Promise<AnnonceDTO | null>;
  delete(id: string, actorId: string): Promise<boolean>;
}
