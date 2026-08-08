// src/usecases/message_usecase/list.conversations.usecase.ts

import type { MessageGateway } from "../../domain/gateways/message.gateway.js";

export class ListConversationsUseCase {
  private constructor(private readonly messageGateway: MessageGateway) {}

  public static create(messageGateway: MessageGateway): ListConversationsUseCase {
    return new ListConversationsUseCase(messageGateway);
  }

  public async execute(userId: string) {
    return this.messageGateway.conversationsForUser(userId);
  }
}
