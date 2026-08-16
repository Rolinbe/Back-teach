// src/infrastructure/repositories/consigne.repository.ts

import type { PrismaClient } from "@prisma/client";

import { Consigne } from "../../domain/entities/Consigne.js";
import type { ConsigneGateway } from "../../domain/gateways/consigne.gateway.js";
import { withRetry } from "./prisma.util.js";

const MENTOR_ROLES = ["MENTOR", "FORMATEUR", "ADMIN", "PEDAGOGIQUE"];

const includeConsigne = {
  mentor: { select: { prenom: true, nom: true } },
  apprenant: { select: { prenom: true, nom: true } },
  formation: { select: { titre: true } },
} as const;

export class ConsigneRepositoryPrisma implements ConsigneGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new ConsigneRepositoryPrisma(prisma);
  }

  private toDomain(raw: any): Consigne {
    return Consigne.reconstitute({
      id: raw.id,
      titre: raw.titre,
      titreMg: raw.titreMg ?? null,
      description: raw.description ?? null,
      descriptionMg: raw.descriptionMg ?? null,
      date: raw.date,
      type: raw.type,
      mentorId: raw.mentorId,
      apprenantId: raw.apprenantId ?? null,
      formationId: raw.formationId ?? null,
      mentor: raw.mentor ? { prenom: raw.mentor.prenom, nom: raw.mentor.nom } : null,
      apprenant: raw.apprenant ? { prenom: raw.apprenant.prenom, nom: raw.apprenant.nom } : null,
      formation: raw.formation ? { titre: raw.formation.titre } : null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  // ─────────────────────────────────────────────
  // MÉTHODES AVEC RETRY
  // ─────────────────────────────────────────────

  public async save(consigne: Consigne): Promise<Consigne> {
    return withRetry(async () => {
      const created = await this.prisma.consigne.create({
        data: {
          id: consigne.id,
          titre: consigne.titre,
          titreMg: consigne.titreMg,
          description: consigne.description,
          descriptionMg: consigne.descriptionMg,
          date: consigne.date,
          type: consigne.type,
          mentorId: consigne.mentorId,
          apprenantId: consigne.apprenantId,
          formationId: consigne.formationId,
        },
        include: includeConsigne,
      });
      return this.toDomain(created);
    }, 3, `save:${consigne.titre.substring(0, 20)}`);
  }

  public async findById(id: string): Promise<Consigne | null> {
    return withRetry(async () => {
      const consigne = await this.prisma.consigne.findUnique({
        where: { id },
        include: includeConsigne,
      });
      return consigne ? this.toDomain(consigne) : null;
    }, 3, `findById:${id}`);
  }

  public async findForUser(userId: string, role: string): Promise<Consigne[]> {
    return withRetry(async () => {
      const isMentor = MENTOR_ROLES.includes(role);

      const where = isMentor ? { mentorId: userId } : await this.buildLearnerWhere(userId);

      const rows = await this.prisma.consigne.findMany({
        where,
        orderBy: { date: "asc" },
        include: includeConsigne,
      });

      return rows.map((r) => this.toDomain(r));
    }, 3, `findForUser:${userId}`);
  }

  public async deleteById(id: string, mentorId: string): Promise<Consigne | null> {
    return withRetry(async () => {
      const existing = await this.prisma.consigne.findFirst({ where: { id, mentorId } });
      if (!existing) return null;
      await this.prisma.consigne.delete({ where: { id } });
      return this.toDomain(existing);
    }, 3, `deleteById:${id}`);
  }

  // ─────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────
  private async buildLearnerWhere(userId: string) {
    const enrolledFormationIds = (
      await this.prisma.enrollment.findMany({
        where: { userId },
        select: { formationId: true },
      })
    ).map((e) => e.formationId);

    return {
      OR: [
        { apprenantId: userId },
        ...(enrolledFormationIds.length > 0
          ? [{ formationId: { in: enrolledFormationIds } }]
          : []),
        { apprenantId: null, formationId: null },
      ],
    };
  }
}
