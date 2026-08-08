// src/domain/gateways/certificat.gateway.ts
import { Certificat } from "../entities/Certificat.js";

export interface CertificatGateway {
  generateForEnrollment(enrollmentId: string, userId: string): Promise<Certificat>;
  listForUser(userId: string): Promise<Certificat[]>;
  verifyByCode(code: string): Promise<Certificat | null>;
}
