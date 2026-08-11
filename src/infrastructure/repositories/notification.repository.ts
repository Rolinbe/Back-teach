// src/infrastructure/repositories/notification.repository.ts

import type { PrismaClient, Role } from "@prisma/client";
import type {
  ConsigneReminderSource,
  CustomNotificationInput,
  NewCoursNotificationSource,
  NotificationGateway,
  UserNotification,
} from "../../domain/gateways/notification.gateway.js";
import { withRetry } from "./prisma.util.js";

const LEARNER_ROLES: Role[] = ["ABONNE"];

export class NotificationRepositoryPrisma implements NotificationGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new NotificationRepositoryPrisma(prisma);
  }

  // ─────────────────────────────────────────────
  // CRÉATION D'UN RAPPEL (consigne publiée)
  // ─────────────────────────────────────────────
  public async createConsigneReminders(consigne: ConsigneReminderSource): Promise<number> {
    return withRetry(async () => {
      const targetUserIds = await this.findTargetUserIds(consigne);
      if (targetUserIds.length === 0) return 0;

      const now = new Date();
      const created = await this.prisma.notifications.createMany({
        data: targetUserIds.map((userId) => ({
          userId,
          type: "REMINDER",
          title: consigne.titre,
          message: `Le mentor a publié une nouvelle consigne : « ${consigne.titre} ».`,
          action: "CONSIGNE",
          metadata: {
            consigneId: consigne.id,
            date: consigne.date.toISOString(),
          },
          status: "PENDING",
          priority: "MEDIUM",
          scheduledFor: consigne.date,
          createdAt: now,
          updatedAt: now,
        })),
      });

      return created.count;
    }, 3, `createConsigneReminders:${consigne.id}`);
  }

  // ─────────────────────────────────────────────
  // LECTURE / MISE À JOUR
  // ─────────────────────────────────────────────
  public async createCustomNotification(input: CustomNotificationInput): Promise<UserNotification | null> {
    return withRetry(async () => {
      const now = new Date();
      const created = await this.prisma.notifications.create({
        data: {
          userId: input.userId,
          type: input.type as any,
          title: input.title,
          message: input.message,
          action: input.action ?? null,
          ...(input.metadata ? { metadata: input.metadata as any } : {}),
          status: "PENDING",
          priority: "MEDIUM",
          createdAt: now,
          updatedAt: now,
        },
      });
      return created
        ? {
            id: created.id,
            userId: created.userId,
            type: created.type,
            title: created.title,
            message: created.message,
            action: created.action,
            metadata: created.metadata,
            status: created.status,
            priority: created.priority,
            readAt: created.readAt,
            scheduledFor: created.scheduledFor,
            createdAt: created.createdAt,
            updatedAt: created.updatedAt,
          }
        : null;
    }, 3, `createCustomNotification:${input.userId.substring(0, 8)}`);
  }

  public async findByUserId(userId: string, limit = 50): Promise<UserNotification[]> {
    return withRetry(async () => {
      const rows = await this.prisma.notifications.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: limit,
      });

      return rows.map((r) => ({
        id: r.id,
        userId: r.userId,
        type: r.type,
        title: r.title,
        message: r.message,
        action: r.action,
        metadata: r.metadata,
        status: r.status,
        priority: r.priority,
        readAt: r.readAt,
        scheduledFor: r.scheduledFor,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
    }, 3, `findByUserId:${userId}`);
  }

  public async markRead(id: string, userId: string): Promise<boolean> {
    return withRetry(async () => {
      const result = await this.prisma.notifications.updateMany({
        where: { id, userId },
        data: {
          status: "READ",
          readAt: new Date(),
          updatedAt: new Date(),
        },
      });
      return result.count > 0;
    }, 3, `markRead:${id}`);
  }

  // ─────────────────────────────────────────────
  // TRAITEMENT DES NOTIFICATIONS PROGRAMMÉES
  // ─────────────────────────────────────────────
  public async processScheduledNotifications(now: Date = new Date()): Promise<number> {
    return withRetry(async () => {
      const result = await this.prisma.notifications.updateMany({
        where: {
          status: "PENDING",
          OR: [{ scheduledFor: null }, { scheduledFor: { lte: now } }],
        },
        data: {
          status: "SENT",
          updatedAt: now,
        },
      });
      return result.count;
    }, 3, "processScheduledNotifications");
  }

  // ─────────────────────────────────────────────
  // NOUVEAU COURS DISPONIBLE
  // ─────────────────────────────────────────────
  public async createNewCoursNotifications(
    input: NewCoursNotificationSource,
  ): Promise<number> {
    return withRetry(async () => {
      const module = await this.prisma.module.findUnique({
        where: { id: input.moduleId },
        select: { formationId: true, formation: { select: { titre: true } } },
      });
      if (!module) return 0;

      const enrollments = await this.prisma.enrollment.findMany({
        where: { formationId: module.formationId, status: "ACTIVE" },
        select: { userId: true },
      });
      const targetUserIds = [...new Set(enrollments.map((e) => e.userId))];
      if (targetUserIds.length === 0) return 0;

      const now = new Date();
      const formationTitre = module.formation?.titre ?? "la formation";
      const created = await this.prisma.notifications.createMany({
        data: targetUserIds.map((userId) => ({
          userId,
          type: "SYSTEM",
          title: "Nouveau cours disponible",
          message: `Un nouveau cours « ${input.coursTitre} » est disponible dans la formation « ${formationTitre} ».`,
          action: "COURS",
          metadata: {
            moduleId: input.moduleId,
            formationId: module.formationId,
          },
          status: "PENDING",
          priority: "MEDIUM",
          createdAt: now,
          updatedAt: now,
        })),
      });

      return created.count;
    }, 3, `createNewCoursNotifications:${input.moduleId.substring(0, 8)}`);
  }

  public async countUnreadByUserId(userId: string): Promise<number> {
    return withRetry(async () => {
      return this.prisma.notifications.count({
        where: { userId, readAt: null },
      });
    }, 3, `countUnreadByUserId:${userId.substring(0, 8)}`);
  }

  // ─────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────
  private async findTargetUserIds(consigne: ConsigneReminderSource): Promise<string[]> {
    // Cible directe : un apprenant précis
    if (consigne.apprenantId) {
      return [consigne.apprenantId];
    }

    // Cible par formation : les apprenants inscrits
    if (consigne.formationId) {
      const enrollments = await this.prisma.enrollment.findMany({
        where: { formationId: consigne.formationId },
        select: { userId: true },
      });
      return enrollments.map((e) => e.userId);
    }

    // Cible globale : tous les apprenants
    const learners = await this.prisma.user.findMany({
      where: { role: { in: LEARNER_ROLES } },
      select: { id: true },
    });
    return learners.map((u) => u.id);
  }
}
