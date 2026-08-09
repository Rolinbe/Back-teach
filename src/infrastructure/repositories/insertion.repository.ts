// src/infrastructure/repositories/insertion.repository.ts

import type { PrismaClient } from "@prisma/client";

import type { InsertionGateway, InsertionMois, InsertionReportData } from "../../domain/gateways/insertion.gateway.js";
import { withRetry } from "./prisma.util.js";

const MOIS_LABELS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

function arrondi(valeur: number): number {
  return Math.round(valeur * 10) / 10;
}

function cleMois(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function libelleMois(date: Date): string {
  return `${MOIS_LABELS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export class InsertionRepositoryPrisma implements InsertionGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient): InsertionRepositoryPrisma {
    return new InsertionRepositoryPrisma(prisma);
  }

  public async getInsertionReport(dateDebut: Date, dateFin: Date): Promise<InsertionReportData> {
    return withRetry(async () => {
      const enrollements = await this.prisma.enrollment.findMany({
        where: {
          enrolledAt: { gte: dateDebut, lte: dateFin },
        },
        select: {
          id: true,
          status: true,
          enrolledAt: true,
          progressPercent: true,
          certificateIssued: true,
          progression: { select: { validationMentor: true } },
        },
        orderBy: { enrolledAt: "asc" },
      });

      const parMoisMap = new Map<string, InsertionMois>();

      for (const e of enrollements) {
        const cle = cleMois(e.enrolledAt);
        let ligne = parMoisMap.get(cle);
        if (!ligne) {
          ligne = {
            mois: cle,
            libelle: libelleMois(e.enrolledAt),
            nbInscrits: 0,
            nbTermines: 0,
            nbCertifies: 0,
            tauxCompletion: 0,
          };
          parMoisMap.set(cle, ligne);
        }
        ligne.nbInscrits += 1;
        if (e.status === "COMPLETED") ligne.nbTermines += 1;
        if (e.certificateIssued) ligne.nbCertifies += 1;
      }

      for (const ligne of parMoisMap.values()) {
        ligne.tauxCompletion = arrondi(ligne.nbInscrits > 0 ? (ligne.nbTermines / ligne.nbInscrits) * 100 : 0);
      }

      const parMois = Array.from(parMoisMap.values());

      const nbInscrits = enrollements.length;
      const nbTermines = enrollements.filter((e) => e.status === "COMPLETED").length;
      const nbCertifies = enrollements.filter((e) => e.certificateIssued).length;
      const nbValidationMentor = enrollements.filter((e) => e.progression?.validationMentor).length;

      const sommeProgressions = enrollements.reduce((acc, e) => acc + (e.progressPercent ?? 0), 0);

      return {
        periode: "custom",
        dateDebut: dateDebut.toISOString(),
        dateFin: dateFin.toISOString(),
        nbInscrits,
        nbTermines,
        nbCertifies,
        tauxCompletion: arrondi(nbInscrits > 0 ? sommeProgressions / nbInscrits : 0),
        tauxInsertion: arrondi(nbInscrits > 0 ? (nbCertifies / nbInscrits) * 100 : 0),
        tauxValidationMentor: arrondi(nbInscrits > 0 ? (nbValidationMentor / nbInscrits) * 100 : 0),
        parMois,
      };
    }, 3, "getInsertionReport");
  }
}
