// src/infrastructure/repositories/message.repository.ts

import type { PrismaClient } from "@prisma/client";

import { Message, type ConversationSummary } from "../../domain/entities/Message.js";
import type { MessageGateway } from "../../domain/gateways/message.gateway.js";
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
}
