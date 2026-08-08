// src/domain/gateways/gamification.gateway.ts

export interface BadgeDTO {
  id: string;
  nom: string;
  description: string;
  iconeUrl: string | null;
  xpRequis: number;
  obtenu: boolean;
  dateObtention: string | null;
}

export interface GamificationProfileDTO {
  xpTotal: number;
  niveauXP: number;
  xpNiveauCourant: number;
  xpProchainNiveau: number;
  progressionPourcentage: number;
  badges: BadgeDTO[];
}

export interface GamificationGateway {
  awardXp(userId: string, xp: number, action?: string): Promise<void>;
  getProfile(userId: string): Promise<GamificationProfileDTO>;
  listBadges(userId?: string): Promise<BadgeDTO[]>;
  ensureDefaultBadges(): Promise<void>;
  classement(limit?: number): Promise<Array<{ userId: string; nom: string; prenom: string; xpTotal: number; niveauXP: number }>>;
}
