// src/usecases/rendu_usecase/soumettre.rendu.usecase.ts

import type { RenduGateway, RenduDTO } from "../../domain/gateways/rendu.gateway.js";
import type { PrismaClient } from "@prisma/client";

export interface SoumettreRenduInput {
  apprenantId: string;
  titre: string;
  description?: string | null;
  lien?: string | null;
  consigneId?: string | null;
  formationId?: string | null;
}

export class SoumettreRenduUseCase {
  private constructor(
    private readonly prisma: PrismaClient,
    private readonly renduGateway: RenduGateway
  ) {}

  public static create(prisma: PrismaClient, renduGateway: RenduGateway): SoumettreRenduUseCase {
    return new SoumettreRenduUseCase(prisma, renduGateway);
  }

  public async execute(dto: SoumettreRenduInput): Promise<RenduDTO> {
    const apprenant = await this.prisma.user.findUnique({
      where: { id: dto.apprenantId },
      select: { id: true, role: true },
    });
    if (!apprenant) {
      throw new Error("Apprenant non trouvé");
    }

    let mentorId: string | null = null;

    if (dto.consigneId) {
      const consigne = await this.prisma.consigne.findUnique({
        where: { id: dto.consigneId },
        select: { mentorId: true },
      });
      if (!consigne) {
        throw new Error("Consigne non trouvée");
      }
      mentorId = consigne.mentorId;
    }

    if (!mentorId && dto.formationId) {
      const formation = await this.prisma.formation.findUnique({
        where: { id: dto.formationId },
        select: { createurId: true },
      });
      if (formation) {
        mentorId = formation.createurId;
      }
    }

    if (!mentorId) {
      const assigne = await this.prisma.user.findUnique({
        where: { id: dto.apprenantId },
        select: { mentorId: true },
      });
      mentorId = assigne?.mentorId ?? null;
    }

    if (!mentorId) {
      throw new Error(
        "Aucun mentor associé. Ton mentor doit être assigné ou le rendu lié à une consigne/formation."
      );
    }

    return this.renduGateway.create({
      titre: dto.titre,
      description: dto.description ?? null,
      lien: dto.lien ?? null,
      apprenantId: dto.apprenantId,
      mentorId,
      consigneId: dto.consigneId ?? null,
      formationId: dto.formationId ?? null,
    });
  }
}
