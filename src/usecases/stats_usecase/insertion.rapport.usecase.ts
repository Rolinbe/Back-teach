// src/usecases/stats_usecase/insertion.rapport.usecase.ts

import type { InsertionGateway, InsertionReportData } from "../../domain/gateways/insertion.gateway.js";

export type PeriodeInsertion = "3mois" | "6mois" | "12mois" | "all";

const PERIODES_VALIDES: PeriodeInsertion[] = ["3mois", "6mois", "12mois", "all"];

export const PERIODE_DEFAUT: PeriodeInsertion = "6mois";

export const LIBELLES_PERIODE: Record<PeriodeInsertion, string> = {
  "3mois": "3 mois",
  "6mois": "6 mois",
  "12mois": "12 mois",
  all: "Tout",
};

export class InsertionRapportUseCase {
  private constructor(private readonly insertionGateway: InsertionGateway) {}

  public static create(insertionGateway: InsertionGateway): InsertionRapportUseCase {
    return new InsertionRapportUseCase(insertionGateway);
  }

  public parsePeriode(value?: string): PeriodeInsertion {
    if (value && (PERIODES_VALIDES as string[]).includes(value)) {
      return value as PeriodeInsertion;
    }
    return PERIODE_DEFAUT;
  }

  public calculerBorne(periode: PeriodeInsertion): { dateDebut: Date; dateFin: Date } {
    const dateFin = new Date();
    if (periode === "all") {
      return { dateDebut: new Date("2000-01-01T00:00:00.000Z"), dateFin };
    }
    const mois = periode === "3mois" ? 3 : periode === "6mois" ? 6 : 12;
    const dateDebut = new Date(dateFin);
    dateDebut.setUTCMonth(dateDebut.getUTCMonth() - mois);
    return { dateDebut, dateFin };
  }

  public async execute(periode?: string): Promise<InsertionReportData> {
    const periodeOk = this.parsePeriode(periode);
    const { dateDebut, dateFin } = this.calculerBorne(periodeOk);
    const rapport = await this.insertionGateway.getInsertionReport(dateDebut, dateFin);
    return { ...rapport, periode: periodeOk };
  }

  public toCsv(rapport: InsertionReportData): string {
    const cell = (v: string | number): string => `"${String(v).replace(/"/g, '""')}"`;
    const lignes: string[] = [];

    lignes.push(cell("Rapport d'insertion professionnelle"));
    lignes.push(cell("Période") + ";" + cell(LIBELLES_PERIODE[rapport.periode as PeriodeInsertion] ?? rapport.periode));
    lignes.push(cell("Du") + ";" + cell(rapport.dateDebut.slice(0, 10)));
    lignes.push(cell("Au") + ";" + cell(rapport.dateFin.slice(0, 10)));
    lignes.push("");
    lignes.push([cell("Inscrits"), cell("Terminés"), cell("Certifiés"), cell("Taux complétion (%)"), cell("Taux insertion (%)"), cell("Validation mentor (%)")].join(";"));
    lignes.push([rapport.nbInscrits, rapport.nbTermines, rapport.nbCertifies, rapport.tauxCompletion, rapport.tauxInsertion, rapport.tauxValidationMentor].map(cell).join(";"));
    lignes.push("");
    lignes.push([cell("Mois"), cell("Inscrits"), cell("Terminés"), cell("Certifiés"), cell("Taux complétion (%)")].join(";"));
    for (const ligne of rapport.parMois) {
      lignes.push([cell(ligne.libelle), ligne.nbInscrits, ligne.nbTermines, ligne.nbCertifies, ligne.tauxCompletion].map(cell).join(";"));
    }

    return lignes.join("\n");
  }
}
