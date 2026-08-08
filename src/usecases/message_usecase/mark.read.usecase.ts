// src/usecases/message_usecase/mark.read.usecase.ts

import type { MessageGateway } from "../../domain/gateways/message.gateway.js";

export class MarkMessageReadUseCase {
  private constructor(private readonly messageGateway: MessageGateway) {}

  public static create(messageGateway: MessageGateway): MarkMessageReadUseCase {
    return new MarkMessageReadUseCase(messageGateway);
  }

  public async execute(userId: string, otherId: string) {
    const count = await this.messageGateway.markRead(userId, otherId);
    return { marquesLus: count };
  }
}
