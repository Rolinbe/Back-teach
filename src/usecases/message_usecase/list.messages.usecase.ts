// src/usecases/message_usecase/list.messages.usecase.ts

import type { MessageGateway } from "../../domain/gateways/message.gateway.js";

export class ListMessagesUseCase {
  private constructor(private readonly messageGateway: MessageGateway) {}

  public static create(messageGateway: MessageGateway): ListMessagesUseCase {
    return new ListMessagesUseCase(messageGateway);
  }

  public async execute(userA: string, userB: string, page = 1, limit = 50) {
    const messages = await this.messageGateway.messagesBetween(userA, userB, page, limit);
    return messages.map((m) => m.toPublic());
  }
}
