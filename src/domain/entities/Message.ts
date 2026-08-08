// src/domain/entities/Message.ts
import crypto from "crypto";

export interface MessageProps {
  id: string;
  senderId: string;
  receiverId: string;
  contenu: string;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  senderNom?: string | null;
  receiverNom?: string | null;
}

export interface ConversationSummary {
  interlocuteur: {
    id: string;
    nom: string;
    prenom: string;
  };
  dernierMessage: string | null;
  dateDernierMessage: Date | null;
  nonLus: number;
}

export class Message {
  private constructor(private readonly props: MessageProps) {}

  public static create(input: {
    senderId: string;
    receiverId: string;
    contenu: string;
  }): Message {
    if (!input.senderId || !input.receiverId) {
      throw new Error("L'expéditeur et le destinataire sont requis");
    }
    if (input.senderId === input.receiverId) {
      throw new Error("Impossible de s'envoyer un message à soi-même");
    }
    if (!input.contenu || input.contenu.trim().length === 0) {
      throw new Error("Le contenu du message est vide");
    }
    if (input.contenu.trim().length > 2000) {
      throw new Error("Le message ne peut pas dépasser 2000 caractères");
    }

    return new Message({
      id: crypto.randomUUID(),
      senderId: input.senderId,
      receiverId: input.receiverId,
      contenu: input.contenu.trim(),
      readAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  public static reconstitute(props: MessageProps): Message {
    return new Message(props);
  }

  get id() { return this.props.id; }
  get senderId() { return this.props.senderId; }
  get receiverId() { return this.props.receiverId; }
  get contenu() { return this.props.contenu; }
  get readAt() { return this.props.readAt; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  public toPublic() {
    return {
      id: this.props.id,
      senderId: this.props.senderId,
      receiverId: this.props.receiverId,
      senderNom: this.props.senderNom ?? null,
      contenu: this.props.contenu,
      lu: this.props.readAt !== null,
      readAt: this.props.readAt,
      createdAt: this.props.createdAt,
    };
  }
}
