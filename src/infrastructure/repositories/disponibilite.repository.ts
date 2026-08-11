// src/infrastructure/repositories/disponibilite.repository.ts

import type { PrismaClient } from "@prisma/client";

import type {
  CreateDisponibiliteInput,
  DisponibiliteDTO,
  DisponibiliteGateway,
} from "../../domain/gateways/disponibilite.gateway.js";
import { withRetry } from "./prisma.util.js";

export class DisponibiliteRepositoryPrisma implements DisponibiliteGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient): DisponibiliteRepositoryPrisma {
    return new DisponibiliteRepositoryPrisma(prisma);
  }

  private toDTO(raw: any): DisponibiliteDTO {
    return {
      id: raw.id,
      mentorId: raw.mentorId,
      date: raw.date,
      heureDebut: raw.heureDebut,
      heureFin: raw.heureFin,
      statut: raw.statut,
      createdAt: raw.createdAt,
    };
  }

  public async create(mentorId: string, input: CreateDisponibiliteInput): Promise<DisponibiliteDTO> {
    return withRetry(async () => {
      const date = new Date(`${input.date}T00:00:00.000Z`);
      if (Number.isNaN(date.getTime())) {
        throw new Error("Date invalide. Format attendu : YYYY-MM-DD");
      }
      if (!/^\d{2}:\d{2}$/.test(input.heureDebut) || !/^\d{2}:\d{2}$/.test(input.heureFin)) {
        throw new Error("Heures invalides. Format attendu : HH:mm");
      }
      const created = await this.prisma.disponibilite.create({
        data: {
          mentorId,
          date,
          heureDebut: input.heureDebut,
          heureFin: input.heureFin,
        },
      });
      return this.toDTO(created);
    }, 3, `createDispo:${mentorId.substring(0, 8)}`);
  }

  public async listByMentor(mentorId: string): Promise<DisponibiliteDTO[]> {
    return withRetry(async () => {
      const rows = await this.prisma.disponibilite.findMany({
        where: { mentorId },
        orderBy: [{ date: "asc" }, { heureDebut: "asc" }],
      });
      return rows.map((r) => this.toDTO(r));
    }, 3, `listDispoMentor:${mentorId.substring(0, 8)}`);
  }

  public async listAvailableByMentor(mentorId: string): Promise<DisponibiliteDTO[]> {
    return withRetry(async () => {
      const rows = await this.prisma.disponibilite.findMany({
        where: { mentorId, statut: "LIBRE" },
        orderBy: [{ date: "asc" }, { heureDebut: "asc" }],
      });
      return rows.map((r) => this.toDTO(r));
    }, 3, `listDispoDispo:${mentorId.substring(0, 8)}`);
  }

  public async findById(id: string): Promise<DisponibiliteDTO | null> {
    return withRetry(async () => {
      const raw = await this.prisma.disponibilite.findUnique({ where: { id } });
      return raw ? this.toDTO(raw) : null;
    }, 3, `findDispo:${id}`);
  }

  public async occuper(id: string, statut: "OCCUPE" | "LIBRE"): Promise<DisponibiliteDTO | null> {
    return withRetry(async () => {
      const existing = await this.prisma.disponibilite.findUnique({ where: { id } });
      if (!existing) {
        throw new Error("Disponibilité non trouvée");
      }
      const updated = await this.prisma.disponibilite.update({
        where: { id },
        data: { statut },
      });
      return this.toDTO(updated);
    }, 3, `occuperDispo:${id}`);
  }

  public async delete(id: string, actorId: string): Promise<boolean> {
    return withRetry(async () => {
      const existing = await this.prisma.disponibilite.findUnique({ where: { id } });
      if (!existing) {
        throw new Error("Disponibilité non trouvée");
      }
      if (existing.mentorId !== actorId) {
        throw new Error("Accès non autorisé à cette disponibilité");
      }
      await this.prisma.disponibilite.delete({ where: { id } });
      return true;
    }, 3, `deleteDispo:${id}`);
  }
}
