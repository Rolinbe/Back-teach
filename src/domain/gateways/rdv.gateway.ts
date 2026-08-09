// src/domain/gateways/rdv.gateway.ts
import { RendezVous } from "../entities/RendezVous.js";

export interface RdvGateway {
  save(rdv: RendezVous): Promise<RendezVous>;
  listForUser(userId: string): Promise<RendezVous[]>;
  findById(id: string): Promise<RendezVous | null>;
  updateStatut(id: string, statut: string, actorId: string): Promise<RendezVous | null>;
  updateVisio(id: string, lienVisio: string, actorId: string): Promise<RendezVous | null>;
}
