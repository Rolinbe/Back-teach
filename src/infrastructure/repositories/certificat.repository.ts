// src/infrastructure/repositories/certificat.repository.ts

import type { PrismaClient } from "@prisma/client";

import { Certificat } from "../../domain/entities/Certificat.js";
import type { CertificatGateway } from "../../domain/gateways/certificat.gateway.js";
import { withRetry } from "./prisma.util.js";

const includeCertificat = {
  formation: { select: { titre: true } },
  user: { select: { prenom: true, nom: true } },
} as const;

export class CertificatRepositoryPrisma implements CertificatGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new CertificatRepositoryPrisma(prisma);
  }

  private toDomain(raw: any): Certificat {
    return Certificat.reconstitute({
      id: raw.id,
      userId: raw.userId,
      formationId: raw.formationId,
      enrollmentId: raw.enrollmentId,
      code: raw.code,
      hash: raw.hash,
      dateEmission: raw.dateEmission,
      pdfUrl: raw.pdfUrl,
      createdAt: raw.createdAt,
      formationTitre: raw.formation?.titre ?? null,
      nomComplet: raw.user ? `${raw.user.prenom} ${raw.user.nom}` : null,
    });
  }

  public async generateForEnrollment(enrollmentId: string, userId: string): Promise<Certificat> {
    return withRetry(async () => {
      return this.prisma.$transaction(async (tx) => {
        // RG-CER-001 : l'inscription doit exister pour cet utilisateur
        const enrollment = await tx.enrollment.findFirst({
          where: { id: enrollmentId, userId },
          select: { id: true, formationId: true, status: true },
        });
        if (!enrollment) {
          throw new Error("Inscription non trouvée pour cet utilisateur");
        }

        // RG-CER-002 : pas de doublon de certificat
        const existing = await tx.certificat.findUnique({
          where: { enrollmentId },
        });
        if (existing) {
          return this.toDomain({
            ...existing,
            formation: await tx.formation.findUnique({
              where: { id: existing.formationId },
              select: { titre: true },
            }),
            user: await tx.user.findUnique({
              where: { id: existing.userId },
              select: { prenom: true, nom: true },
            }),
          });
        }

        // RG-CER-003 : la formation doit être terminée (progression 100% ou statut COMPLETED)
        const progression = await tx.progression.findFirst({
          where: { userId, formationId: enrollment.formationId },
          select: { pourcentage: true },
        });
        const estTerminee =
          enrollment.status === "COMPLETED" ||
          (progression !== null && progression.pourcentage >= 100);
        if (!estTerminee) {
          throw new Error("La formation n'est pas encore terminée (progression inférieure à 100%)");
        }

        const certificat = Certificat.create({
          userId,
          formationId: enrollment.formationId,
          enrollmentId,
        });

        const created = await tx.certificat.create({
          data: {
            id: certificat.id,
            userId: certificat.userId,
            formationId: certificat.formationId,
            enrollmentId: certificat.enrollmentId,
            code: certificat.code,
            hash: certificat.hash,
            dateEmission: certificat.dateEmission,
          },
          include: includeCertificat,
        });

        return this.toDomain(created);
      });
    }, 3, `generateForEnrollment:${enrollmentId}`);
  }

  public async listForUser(userId: string): Promise<Certificat[]> {
    return withRetry(async () => {
      const rows = await this.prisma.certificat.findMany({
        where: { userId },
        include: includeCertificat,
        orderBy: { dateEmission: "desc" },
      });
      return rows.map((r) => this.toDomain(r));
    }, 3, `listForUser:${userId}`);
  }

  public async verifyByCode(code: string): Promise<Certificat | null> {
    return withRetry(async () => {
      const certificat = await this.prisma.certificat.findFirst({
        where: { code },
        include: includeCertificat,
      });
      return certificat ? this.toDomain(certificat) : null;
    }, 3, `verifyByCode:${code}`);
  }
}
