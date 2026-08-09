// src/infrastructure/repositories/rdv.repository.ts

import type { PrismaClient } from "@prisma/client";

import { RendezVous } from "../../domain/entities/RendezVous.js";
import type { RdvGateway } from "../../domain/gateways/rdv.gateway.js";
import { withRetry } from "./prisma.util.js";

const RDV_STATUSES = ["EN_ATTENTE", "CONFIRME", "ANNULE", "TERMINE", "EXPIRE"];

const includeRdv = {
  mentor: { select: { prenom: true, nom: true } },
  abonne: { select: { prenom: true, nom: true } },
} as const;

export class RdvRepositoryPrisma implements RdvGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new RdvRepositoryPrisma(prisma);
  }

  private toDomain(raw: any): RendezVous {
    return RendezVous.reconstitute({
      id: raw.id,
      mentorId: raw.mentorId,
      abonneId: raw.abonneId,
      formationId: raw.formationId,
      dateRdv: raw.dateRdv,
      dureeMinute: raw.dureeMinute,
      type: raw.type,
      statut: raw.statut,
      lienVisio: raw.lienVisio,
      motif: raw.motif,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      mentorNom: raw.mentor ? `${raw.mentor.prenom} ${raw.mentor.nom}` : null,
      abonneNom: raw.abonne ? `${raw.abonne.prenom} ${raw.abonne.nom}` : null,
    });
  }

  public async save(rdv: RendezVous): Promise<RendezVous> {
    return withRetry(async () => {
      const created = await this.prisma.rendezVous.create({
        data: {
          id: rdv.id,
          mentorId: rdv.mentorId,
          abonneId: rdv.abonneId,
          formationId: rdv.formationId,
          dateRdv: rdv.dateRdv,
          dureeMinute: rdv.dureeMinute,
          type: rdv.type,
          statut: rdv.statut,
          motif: rdv.motif,
        },
        include: includeRdv,
      });
      return this.toDomain(created);
    }, 3, `saveRdv:${rdv.id}`);
  }

  public async listForUser(userId: string): Promise<RendezVous[]> {
    return withRetry(async () => {
      const rows = await this.prisma.rendezVous.findMany({
        where: { OR: [{ mentorId: userId }, { abonneId: userId }] },
        orderBy: { dateRdv: "desc" },
        include: includeRdv,
      });
      return rows.map((r) => this.toDomain(r));
    }, 3, `listRdv:${userId}`);
  }

  public async findById(id: string): Promise<RendezVous | null> {
    return withRetry(async () => {
      const rdv = await this.prisma.rendezVous.findUnique({
        where: { id },
        include: includeRdv,
      });
      return rdv ? this.toDomain(rdv) : null;
    }, 3, `findRdvById:${id}`);
  }

  public async updateStatut(id: string, statut: string, actorId: string): Promise<RendezVous | null> {
    return withRetry(async () => {
      const existing = await this.prisma.rendezVous.findUnique({ where: { id } });
      if (!existing) {
        throw new Error("Rendez-vous non trouvé");
      }
      if (existing.mentorId !== actorId && existing.abonneId !== actorId) {
        throw new Error("Accès non autorisé à ce rendez-vous");
      }
      if (!RDV_STATUSES.includes(statut)) {
        throw new Error(`Statut invalide. Valeurs acceptées : ${RDV_STATUSES.join(", ")}`);
      }

      const updated = await this.prisma.rendezVous.update({
        where: { id },
        data: { statut: statut as any },
        include: includeRdv,
      });
      return this.toDomain(updated);
    }, 3, `updateRdv:${id}:${statut}`);
  }

  public async updateVisio(id: string, lienVisio: string, actorId: string): Promise<RendezVous | null> {
    return withRetry(async () => {
      const existing = await this.prisma.rendezVous.findUnique({ where: { id } });
      if (!existing) {
        throw new Error("Rendez-vous non trouvé");
      }
      if (existing.mentorId !== actorId) {
        throw new Error("Seul le mentor peut générer le lien de visioconférence");
      }

      const updated = await this.prisma.rendezVous.update({
        where: { id },
        data: { lienVisio },
        include: includeRdv,
      });
      return this.toDomain(updated);
    }, 3, `updateVisio:${id}`);
  }
}
