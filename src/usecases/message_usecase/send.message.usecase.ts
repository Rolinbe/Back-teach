// src/usecases/message_usecase/send.message.usecase.ts

import { Message } from "../../domain/entities/Message.js";
import type { MessageGateway } from "../../domain/gateways/message.gateway.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";

export class SendMessageUseCase {
  private constructor(
    private readonly messageGateway: MessageGateway,
    private readonly userGateway: UserGateway
  ) {}

  public static create(
    messageGateway: MessageGateway,
    userGateway: UserGateway
  ): SendMessageUseCase {
    return new SendMessageUseCase(messageGateway, userGateway);
  }

  public async execute(senderId: string, receiverId: string, contenu: string) {
    // RG-MSG-001 : le destinataire doit exister
    const receiver = await this.userGateway.findById(receiverId);
    if (!receiver) {
      throw new Error("Le destinataire n'existe pas");
    }

    const message = Message.create({ senderId, receiverId, contenu });
    const saved = await this.messageGateway.send(message);
    return saved.toPublic();
  }
}
