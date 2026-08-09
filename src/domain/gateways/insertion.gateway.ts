// src/domain/gateways/insertion.gateway.ts

export interface InsertionMois {
  mois: string;
  libelle: string;
  nbInscrits: number;
  nbTermines: number;
  nbCertifies: number;
  tauxCompletion: number;
}

export interface InsertionReportData {
  periode: string;
  dateDebut: string;
  dateFin: string;
  nbInscrits: number;
  nbTermines: number;
  nbCertifies: number;
  tauxCompletion: number;
  tauxInsertion: number;
  tauxValidationMentor: number;
  parMois: InsertionMois[];
}

export interface InsertionGateway {
  getInsertionReport(dateDebut: Date, dateFin: Date): Promise<InsertionReportData>;
}
