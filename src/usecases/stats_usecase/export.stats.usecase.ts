// src/usecases/stats_usecase/export.stats.usecase.ts

import type { StatsGateway, StatsSummary } from "../../domain/gateways/stats.gateway.js";

function csvLine(columns: string[]): string {
  return columns
    .map((c) => {
      const s = String(c ?? "");
      return `"${s.replace(/"/g, '""')}"`;
    })
    .join(";");
}

export class ExportStatsUseCase {
  private constructor(private readonly statsGateway: StatsGateway) {}

  public static create(statsGateway: StatsGateway): ExportStatsUseCase {
    return new ExportStatsUseCase(statsGateway);
  }

  public async execute(): Promise<string> {
    const stats = await this.statsGateway.exportStats();

    const lines: string[] = [];
    lines.push(csvLine(["Indicateur", "Valeur"]));

    const simple: Array<[string, number]> = [
      ["Utilisateurs (total)", stats.usersTotal],
      ["Formations (total)", stats.formationsTotal],
      ["Modules", stats.modulesTotal],
      ["Cours", stats.coursTotal],
      ["Supports", stats.supportsTotal],
      ["Inscriptions (total)", stats.enrollmentsTotal],
      ["Quiz", stats.quizTotal],
      ["Tentatives de quiz", stats.tentativesQuiz],
      ["Messages", stats.messagesTotal],
      ["Consignes", stats.consignesTotal],
      ["Feedbacks", stats.feedbacksTotal],
      ["Certificats émis", stats.certificatsTotal],
      ["Rendez-vous mentorat", stats.rendezVousTotal],
    ];
    for (const [label, value] of simple) {
      lines.push(csvLine([label, String(value)]));
    }

    lines.push(csvLine(["Utilisateurs par rôle", ""]));
    for (const [role, count] of Object.entries(stats.usersParRole)) {
      lines.push(csvLine([`  ${role}`, String(count)]));
    }

    lines.push(csvLine(["Formations par statut", ""]));
    for (const [statut, count] of Object.entries(stats.formationsParStatut)) {
      lines.push(csvLine([`  ${statut}`, String(count)]));
    }

    lines.push(csvLine(["Inscriptions par statut", ""]));
    for (const [statut, count] of Object.entries(stats.enrollmentsParStatut)) {
      lines.push(csvLine([`  ${statut}`, String(count)]));
    }

    return lines.join("\n");
  }
}
