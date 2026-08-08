// src/infrastructure/repositories/gamification.repository.ts

import type { PrismaClient } from "@prisma/client";

import { SEUILS_NIVEAUX_XP } from "../../shared/constant.js";
import type {
  BadgeDTO,
  GamificationGateway,
  GamificationProfileDTO,
} from "../../domain/gateways/gamification.gateway.js";
import { withRetry } from "./prisma.util.js";

const DEFAULT_BADGES = [
  {
    nom: "PREMIER_PAS",
    description: "Terminer son premier cours",
    iconeUrl: null,
    xpRequis: 0,
    critere: { type: "COURS_VU", seuil: 1 },
  },
  {
    nom: "ASSIDU",
    description: "Terminer 10 cours",
    iconeUrl: null,
    xpRequis: 100,
    critere: { type: "COURS_VU", seuil: 10 },
  },
  {
    nom: "ESP_DETECTE",
    description: "Terminer 25 cours",
    iconeUrl: null,
    xpRequis: 250,
    critere: { type: "COURS_VU", seuil: 25 },
  },
  {
    nom: "MAITRE_QUIZ",
    description: "Réussir son premier quiz",
    iconeUrl: null,
    xpRequis: 25,
    critere: { type: "QUIZ_REUSSI", seuil: 1 },
  },
  {
    nom: "CHAMPION_QUIZ",
    description: "Réussir 5 quiz",
    iconeUrl: null,
    xpRequis: 125,
    critere: { type: "QUIZ_REUSSI", seuil: 5 },
  },
  {
    nom: "DIPLOME",
    description: "Obtenir un certificat de formation",
    iconeUrl: null,
    xpRequis: 100,
    critere: { type: "FORMATION_TERMINEE", seuil: 1 },
  },
  {
    nom: "EXPLORATEUR",
    description: "S'inscrire à 3 formations",
    iconeUrl: null,
    xpRequis: 150,
    critere: { type: "ENROLLMENT", seuil: 3 },
  },
  {
    nom: "DECOUVREUR",
    description: "Atteindre 50 XP",
    iconeUrl: null,
    xpRequis: 50,
    critere: { type: "XP", seuil: 50 },
  },
  {
    nom: "STAGIAIRE",
    description: "Atteindre 300 XP",
    iconeUrl: null,
    xpRequis: 300,
    critere: { type: "XP", seuil: 300 },
  },
] as const;

export class GamificationRepositoryPrisma implements GamificationGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new GamificationRepositoryPrisma(prisma);
  }

  private niveauFromXp(xp: number): number {
    let niveau = 1;
    for (let i = 0; i < SEUILS_NIVEAUX_XP.length; i++) {
      const seuil = SEUILS_NIVEAUX_XP[i];
      if (seuil !== undefined && xp >= seuil) {
        niveau = i + 1;
      } else {
        break;
      }
    }
    return niveau;
  }

  public async ensureDefaultBadges(): Promise<void> {
    return withRetry(async () => {
      for (const badge of DEFAULT_BADGES) {
        await this.prisma.badge.upsert({
          where: { nom: badge.nom },
          create: {
            nom: badge.nom,
            description: badge.description,
            iconeUrl: badge.iconeUrl,
            xpRequis: badge.xpRequis,
            critere: badge.critere,
          },
          update: {},
        });
      }
    }, 3, "ensureDefaultBadges");
  }

  public async awardXp(userId: string, xp: number, action?: string): Promise<void> {
    return withRetry(async () => {
      await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({ where: { id: userId }, select: { xpTotal: true } });
        if (!user) return;

        const nouveauXp = user.xpTotal + xp;
        await tx.user.update({
          where: { id: userId },
          data: {
            xpTotal: nouveauXp,
            niveauXP: this.niveauFromXp(nouveauXp),
          },
        });

        const badges = await tx.badge.findMany();
        for (const badge of badges) {
          const critere = (badge.critere ?? {}) as any;
          const type = critere?.type;

          if (type === "XP") {
            const seuil = critere?.seuil ?? badge.xpRequis;
            if (nouveauXp >= seuil) {
              await tx.userBadge.create({ data: { userId, badgeId: badge.id } }).catch(() => {
                // Ignorer les doublons (contrainte unique userId+badgeId)
              });
            }
            continue;
          }

          if (action && type === action) {
            let count = 0;
            if (type === "QUIZ_REUSSI") {
              count = await tx.quizAttempt.count({ where: { userId, reussi: true } });
            } else if (type === "FORMATION_TERMINEE") {
              count = await tx.certificat.count({ where: { userId } });
            } else if (type === "ENROLLMENT") {
              count = await tx.enrollment.count({ where: { userId } });
            } else if (type === "COURS_VU") {
              const progressions = await tx.progression.findMany({
                where: { userId },
                select: { coursProgressions: true },
              });
              const ids = new Set<string>();
              for (const p of progressions) {
                for (const key of Object.keys((p.coursProgressions ?? {}) as Record<string, unknown>)) {
                  ids.add(key);
                }
              }
              count = ids.size;
            }

            const seuil = critere?.seuil ?? 1;
            if (count >= seuil) {
              await tx.userBadge.create({ data: { userId, badgeId: badge.id } }).catch(() => {
                // Ignorer les doublons
              });
            }
          }
        }
      });
    }, 3, `awardXp:${userId}:${xp}`);
  }

  public async getProfile(userId: string): Promise<GamificationProfileDTO> {
    return withRetry(async () => {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          xpTotal: true,
          niveauXP: true,
          badges: { include: { badge: true } },
        },
      });
      if (!user) {
        throw new Error("Utilisateur non trouvé");
      }

      const xp = user.xpTotal;
      const niveau = user.niveauXP;
      const base = SEUILS_NIVEAUX_XP[Math.min(niveau - 1, SEUILS_NIVEAUX_XP.length - 1)] ?? 0;
      const suivant =
        niveau < SEUILS_NIVEAUX_XP.length
          ? SEUILS_NIVEAUX_XP[niveau] ?? base
          : base;
      const progressionPourcentage =
        suivant > base ? Math.min(100, Math.round(((xp - base) / (suivant - base)) * 100)) : 100;

      const badges: BadgeDTO[] = user.badges.map((ub) => ({
        id: ub.badge.id,
        nom: ub.badge.nom,
        description: ub.badge.description,
        iconeUrl: ub.badge.iconeUrl,
        xpRequis: ub.badge.xpRequis,
        obtenu: true,
        dateObtention: ub.dateObtention.toISOString(),
      }));

      return {
        xpTotal: xp,
        niveauXP: niveau,
        xpNiveauCourant: base,
        xpProchainNiveau: suivant,
        progressionPourcentage,
        badges,
      };
    }, 3, `getProfile:${userId}`);
  }

  public async listBadges(userId?: string): Promise<BadgeDTO[]> {
    return withRetry(async () => {
      const owned = userId
        ? await this.prisma.userBadge.findMany({
            where: { userId },
            select: { badgeId: true, dateObtention: true },
          })
        : [];
      const ownedMap = new Map(owned.map((o) => [o.badgeId, o.dateObtention]));

      const badges = await this.prisma.badge.findMany({ orderBy: { xpRequis: "asc" } });
      return badges.map((b) => ({
        id: b.id,
        nom: b.nom,
        description: b.description,
        iconeUrl: b.iconeUrl,
        xpRequis: b.xpRequis,
        obtenu: ownedMap.has(b.id),
        dateObtention: ownedMap.get(b.id)?.toISOString() ?? null,
      }));
    }, 3, `listBadges:${userId ?? "all"}`);
  }

  public async classement(limit = 10): Promise<any[]> {
    return withRetry(async () => {
      const rows = await this.prisma.user.findMany({
        select: {
          id: true,
          nom: true,
          prenom: true,
          xpTotal: true,
          niveauXP: true,
        },
        orderBy: { xpTotal: "desc" },
        take: limit,
      });
      return rows;
    }, 3, `classement:${limit}`);
  }
}
