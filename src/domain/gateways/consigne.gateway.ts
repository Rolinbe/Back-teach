// src/domain/gateways/consigne.gateway.ts
import { Consigne } from "../entities/Consigne.js";

export interface ConsigneGateway {
  save(consigne: Consigne): Promise<Consigne>;
  findForUser(userId: string, role: string): Promise<Consigne[]>;
  findById(id: string): Promise<Consigne | null>;
  deleteById(id: string, mentorId: string): Promise<Consigne | null>;
}
