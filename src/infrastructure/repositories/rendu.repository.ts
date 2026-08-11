// src/infrastructure/repositories/rendu.repository.ts

import type { PrismaClient } from "@prisma/client";

import type {
  CreateRenduInput,
  RenduDTO,
  RenduGateway,
} from "../../domain/gateways/rendu.gateway.js";
import { withRetry } from "./prisma.util.js";

const includeRendu = {
  apprenant: { select: { prenom: true, nom: true } },
  mentor: { select: { prenom: true, nom: true } },
  consigne: { select: { titre: true } },
  formation: { select: { titre: true } },
} as const;

export class RenduRepositoryPrisma implements RenduGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient): RenduRepositoryPrisma {
    return new RenduRepositoryPrisma(prisma);
  }

  private toDTO(raw: any): RenduDTO {
    return {
      id: raw.id,
      titre: raw.titre,
      description: raw.description ?? null,
      lien: raw.lien ?? null,
      apprenantId: raw.apprenantId,
      mentorId: raw.mentorId,
      consigneId: raw.consigneId ?? null,
      formationId: raw.formationId ?? null,
      statut: raw.statut,
      note: raw.note ?? null,
      feedback: raw.feedback ?? null,
      dateSoumission: raw.dateSoumission,
      dateCorrection: raw.dateCorrection ?? null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      apprenantNom: raw.apprenant ? `${raw.apprenant.prenom} ${raw.apprenant.nom}` : null,
      mentorNom: raw.mentor ? `${raw.mentor.prenom} ${raw.mentor.nom}` : null,
      consigneTitre: raw.consigne?.titre ?? null,
      formationTitre: raw.formation?.titre ?? null,
    };
  }

  public async create(input: CreateRenduInput): Promise<RenduDTO> {
    return withRetry(async () => {
      const created = await this.prisma.rendu.create({
        data: {
          titre: input.titre,
          description: input.description ?? null,
          lien: input.lien ?? null,
          apprenantId: input.apprenantId,
          mentorId: input.mentorId,
          consigneId: input.consigneId ?? null,
          formationId: input.formationId ?? null,
        },
        include: includeRendu,
      });
      return this.toDTO(created);
    }, 3, `createRendu:${input.apprenantId.substring(0, 8)}`);
  }

  public async findById(id: string): Promise<RenduDTO | null> {
    return withRetry(async () => {
      const raw = await this.prisma.rendu.findUnique({
        where: { id },
        include: includeRendu,
      });
      return raw ? this.toDTO(raw) : null;
    }, 3, `findRendu:${id}`);
  }

  public async listForApprenant(apprenantId: string): Promise<RenduDTO[]> {
    return withRetry(async () => {
      const rows = await this.prisma.rendu.findMany({
        where: { apprenantId },
        orderBy: { dateSoumission: "desc" },
        include: includeRendu,
      });
      return rows.map((r) => this.toDTO(r));
    }, 3, `listRenduApprenant:${apprenantId.substring(0, 8)}`);
  }

  public async listForMentor(mentorId: string): Promise<RenduDTO[]> {
    return withRetry(async () => {
      const rows = await this.prisma.rendu.findMany({
        where: { mentorId },
        orderBy: { dateSoumission: "desc" },
        include: includeRendu,
      });
      return rows.map((r) => this.toDTO(r));
    }, 3, `listRenduMentor:${mentorId.substring(0, 8)}`);
  }

  public async corriger(
    id: string,
    actorId: string,
    data: { note: number; feedback: string }
  ): Promise<RenduDTO | null> {
    return withRetry(async () => {
      const existing = await this.prisma.rendu.findUnique({ where: { id } });
      if (!existing) {
        throw new Error("Rendu non trouvé");
      }
      if (existing.mentorId !== actorId) {
        throw new Error("Seul le mentor concerné peut corriger ce rendu");
      }

      const updated = await this.prisma.rendu.update({
        where: { id },
        data: {
          note: data.note,
          feedback: data.feedback,
          statut: "CORRIGE",
          dateCorrection: new Date(),
        },
        include: includeRendu,
      });
      return this.toDTO(updated);
    }, 3, `corrigerRendu:${id}`);
  }
}
