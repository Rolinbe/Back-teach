// src/infrastructure/repositories/message.repository.ts

import type { PrismaClient } from "@prisma/client";

import { Message, type ConversationSummary } from "../../domain/entities/Message.js";
import type { MessageGateway, MentorContactDTO } from "../../domain/gateways/message.gateway.js";
import { withRetry } from "./prisma.util.js";

const userSelect = { select: { prenom: true, nom: true } } as const;

export class MessageRepositoryPrisma implements MessageGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new MessageRepositoryPrisma(prisma);
  }

  private toDomain(raw: any): Message {
    return Message.reconstitute({
      id: raw.id,
      senderId: raw.senderId,
      receiverId: raw.receiverId,
      contenu: raw.contenu,
      readAt: raw.readAt,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      senderNom: raw.sender ? `${raw.sender.prenom} ${raw.sender.nom}` : null,
      receiverNom: raw.receiver ? `${raw.receiver.prenom} ${raw.receiver.nom}` : null,
    });
  }

  public async send(message: Message): Promise<Message> {
    return withRetry(async () => {
      const created = await this.prisma.message.create({
        data: {
          id: message.id,
          senderId: message.senderId,
          receiverId: message.receiverId,
          contenu: message.contenu,
          readAt: null,
        },
        include: {
          sender: userSelect,
          receiver: userSelect,
        },
      });
      return this.toDomain(created);
    }, 3, `send:${message.id}`);
  }

  public async conversationsForUser(userId: string): Promise<ConversationSummary[]> {
    return withRetry(async () => {
      const [sent, received] = await Promise.all([
        this.prisma.message.findMany({
          where: { senderId: userId },
          orderBy: { createdAt: "desc" },
          take: 500,
          include: { receiver: userSelect },
        }),
        this.prisma.message.findMany({
          where: { receiverId: userId },
          orderBy: { createdAt: "desc" },
          take: 500,
          include: { sender: userSelect },
        }),
      ]);

      const unread = await this.prisma.message.groupBy({
        by: ["senderId"],
        where: { receiverId: userId, readAt: null },
        _count: { _all: true },
      });
      const unreadMap = new Map(unread.map((u) => [u.senderId, u._count._all]));

      const conversations = new Map<string, ConversationSummary>();

      for (const m of sent) {
        const otherId = m.receiverId;
        if (!conversations.has(otherId)) {
          conversations.set(otherId, {
            interlocuteur: { id: otherId, nom: m.receiver.nom, prenom: m.receiver.prenom },
            dernierMessage: m.contenu,
            dateDernierMessage: m.createdAt,
            nonLus: 0,
          });
        }
      }

      for (const m of received) {
        const otherId = m.senderId;
        if (!conversations.has(otherId)) {
          conversations.set(otherId, {
            interlocuteur: { id: otherId, nom: m.sender.nom, prenom: m.sender.prenom },
            dernierMessage: m.contenu,
            dateDernierMessage: m.createdAt,
            nonLus: unreadMap.get(otherId) ?? 0,
          });
        }
      }

      const result = Array.from(conversations.values());
      result.sort((a, b) => (b.dateDernierMessage?.getTime() ?? 0) - (a.dateDernierMessage?.getTime() ?? 0));
      return result;
    }, 3, `conversationsForUser:${userId}`);
  }

  public async messagesBetween(userA: string, userB: string, page = 1, limit = 50): Promise<Message[]> {
    return withRetry(async () => {
      const skip = (page - 1) * limit;
      const rows = await this.prisma.message.findMany({
        where: {
          OR: [
            { senderId: userA, receiverId: userB },
            { senderId: userB, receiverId: userA },
          ],
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: { sender: userSelect },
      });
      return rows.reverse().map((r) => this.toDomain(r));
    }, 3, `messagesBetween:${userA}:${userB}`);
  }

  public async markRead(userId: string, otherId: string): Promise<number> {
    return withRetry(async () => {
      const result = await this.prisma.message.updateMany({
        where: { receiverId: userId, senderId: otherId, readAt: null },
        data: { readAt: new Date() },
      });
      return result.count;
    }, 3, `markRead:${userId}:${otherId}`);
  }

  public async countUnread(userId: string): Promise<number> {
    return withRetry(async () => {
      return this.prisma.message.count({
        where: { receiverId: userId, readAt: null },
      });
    }, 3, `countUnread:${userId}`);
  }

  public async listMentorsFor(userId: string): Promise<MentorContactDTO[]> {
    return withRetry(async () => {
      const [enrollments, consignes] = await Promise.all([
        this.prisma.enrollment.findMany({
          where: { userId },
          select: {
            formation: {
              select: { createurId: true, titre: true },
            },
          },
        }),
        this.prisma.consigne.findMany({
          where: { apprenantId: userId },
          select: {
            mentor: {
              select: { id: true, nom: true, prenom: true, email: true },
            },
            formation: { select: { titre: true } },
          },
        }),
      ]);

      const parMentorId = new Map<string, { mentorId: string; formations: Set<string> }>();

      for (const e of enrollments) {
        const createurId = e.formation?.createurId;
        if (!createurId) continue;
        if (!parMentorId.has(createurId)) {
          parMentorId.set(createurId, { mentorId: createurId, formations: new Set() });
        }
        if (e.formation?.titre) parMentorId.get(createurId)!.formations.add(e.formation.titre);
      }

      for (const c of consignes) {
        const mentor = c.mentor;
        if (!mentor) continue;
        if (!parMentorId.has(mentor.id)) {
          parMentorId.set(mentor.id, { mentorId: mentor.id, formations: new Set() });
        }
        if (c.formation?.titre) parMentorId.get(mentor.id)!.formations.add(c.formation.titre);
      }

      if (parMentorId.size === 0) return [];

      const mentorIds = Array.from(parMentorId.keys());
      const mentors = await this.prisma.user.findMany({
        where: { id: { in: mentorIds }, statut: "ACTIF" },
        select: { id: true, nom: true, prenom: true, email: true },
      });

      return mentors.map((m) => ({
        id: m.id,
        nom: m.nom,
        prenom: m.prenom,
        email: m.email,
        formations: Array.from(parMentorId.get(m.id)?.formations ?? []),
      }));
    }, 3, `listMentorsFor:${userId}`);
  }
}
