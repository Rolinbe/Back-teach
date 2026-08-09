// src/domain/gateways/message.gateway.ts
import { Message, type ConversationSummary } from "../entities/Message.js";

export interface MentorContactDTO {
  id: string;
  nom: string;
  prenom: string;
  email: string | null;
  formations: string[];
}

export interface MessageGateway {
  send(message: Message): Promise<Message>;
  conversationsForUser(userId: string): Promise<ConversationSummary[]>;
  messagesBetween(userA: string, userB: string, page?: number, limit?: number): Promise<Message[]>;
  markRead(userId: string, otherId: string): Promise<number>;
  countUnread(userId: string): Promise<number>;
  listMentorsFor(userId: string): Promise<MentorContactDTO[]>;
}
