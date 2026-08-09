// src/usecases/message_usecase/list.mentors.usecase.ts

import type { MessageGateway } from "../../domain/gateways/message.gateway.js";

export class ListMentorsUseCase {
  private constructor(private readonly messageGateway: MessageGateway) {}

  public static create(messageGateway: MessageGateway): ListMentorsUseCase {
    return new ListMentorsUseCase(messageGateway);
  }

  public async execute(userId: string) {
    return this.messageGateway.listMentorsFor(userId);
  }
}
