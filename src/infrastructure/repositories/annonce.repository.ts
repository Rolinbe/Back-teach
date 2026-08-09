// src/infrastructure/repositories/annonce.repository.ts

import type { PrismaClient } from "@prisma/client";

import type { AnnonceDTO, AnnonceGateway, CreateAnnonceInput } from "../../domain/gateways/annonce.gateway.js";
import { withRetry } from "./prisma.util.js";

const ANNOUNCE_TYPES = ["ANNONCE", "RESSOURCE"];

const includeAnnonce = {
  mentor: { select: { prenom: true, nom: true } },
  formation: { select: { id: true, titre: true } },
} as const;

export class AnnonceRepositoryPrisma implements AnnonceGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient): AnnonceRepositoryPrisma {
    return new AnnonceRepositoryPrisma(prisma);
  }

  private toDTO(raw: any): AnnonceDTO {
    return {
      id: raw.id,
      mentorId: raw.mentorId,
      mentorNom: raw.mentor ? `${raw.mentor.prenom} ${raw.mentor.nom}` : "Mentor",
      formationId: raw.formation?.id ?? null,
      formationTitre: raw.formation?.titre ?? null,
      titre: raw.titre,
      contenu: raw.contenu,
      type: raw.type,
      lien: raw.lien,
      createdAt: raw.createdAt,
    };
  }

  public async create(mentorId: string, input: CreateAnnonceInput): Promise<AnnonceDTO> {
    return withRetry(async () => {
      const type = input.type || "ANNONCE";
      if (!ANNOUNCE_TYPES.includes(type)) {
        throw new Error(`Type invalide. Valeurs acceptées : ${ANNOUNCE_TYPES.join(", ")}`);
      }
      const created = await this.prisma.annonce.create({
        data: {
          mentorId,
          formationId: input.formationId ?? null,
          titre: input.titre,
          contenu: input.contenu,
          type: type as any,
          lien: input.lien ?? null,
        },
        include: includeAnnonce,
      });
      return this.toDTO(created);
    }, 3, `createAnnonce:${mentorId.substring(0, 8)}`);
  }

  public async listByMentor(mentorId: string): Promise<AnnonceDTO[]> {
    return withRetry(async () => {
      const rows = await this.prisma.annonce.findMany({
        where: { mentorId },
        orderBy: { createdAt: "desc" },
        include: includeAnnonce,
      });
      return rows.map((r) => this.toDTO(r));
    }, 3, `listAnnoncesMentor:${mentorId.substring(0, 8)}`);
  }

  public async listForApprenant(apprenantId: string): Promise<AnnonceDTO[]> {
    return withRetry(async () => {
      const consignes = await this.prisma.consigne.findMany({
        where: { apprenantId },
        select: { mentorId: true },
        distinct: ["mentorId"],
      });
      const enrollments = await this.prisma.enrollment.findMany({
        where: { userId: apprenantId },
        select: { formation: { select: { createurId: true } } },
      });
      const mentorIds = new Set<string>();
      consignes.forEach((c) => mentorIds.add(c.mentorId));
      enrollments.forEach((e) => {
        if (e.formation?.createurId) mentorIds.add(e.formation.createurId);
      });
      if (mentorIds.size === 0) return [];

      const rows = await this.prisma.annonce.findMany({
        where: { mentorId: { in: Array.from(mentorIds) } },
        orderBy: { createdAt: "desc" },
        include: includeAnnonce,
      });
      return rows.map((r) => this.toDTO(r));
    }, 3, `listAnnoncesApprenant:${apprenantId.substring(0, 8)}`);
  }

  public async findById(id: string): Promise<AnnonceDTO | null> {
    return withRetry(async () => {
      const raw = await this.prisma.annonce.findUnique({
        where: { id },
        include: includeAnnonce,
      });
      return raw ? this.toDTO(raw) : null;
    }, 3, `findAnnonce:${id}`);
  }

  public async delete(id: string, actorId: string): Promise<boolean> {
    return withRetry(async () => {
      const existing = await this.prisma.annonce.findUnique({ where: { id } });
      if (!existing) {
        throw new Error("Annonce non trouvée");
      }
      if (existing.mentorId !== actorId) {
        throw new Error("Accès non autorisé à cette annonce");
      }
      await this.prisma.annonce.delete({ where: { id } });
      return true;
    }, 3, `deleteAnnonce:${id}`);
  }
}
