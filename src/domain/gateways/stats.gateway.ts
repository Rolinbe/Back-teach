// src/domain/gateways/stats.gateway.ts

export interface StatsSummary {
  usersTotal: number;
  usersParRole: Record<string, number>;
  formationsTotal: number;
  formationsParStatut: Record<string, number>;
  modulesTotal: number;
  coursTotal: number;
  supportsTotal: number;
  enrollmentsTotal: number;
  enrollmentsParStatut: Record<string, number>;
  quizTotal: number;
  tentativesQuiz: number;
  messagesTotal: number;
  consignesTotal: number;
  feedbacksTotal: number;
  certificatsTotal: number;
  rendezVousTotal: number;
}

export interface StatsGateway {
  exportStats(): Promise<StatsSummary>;
}
