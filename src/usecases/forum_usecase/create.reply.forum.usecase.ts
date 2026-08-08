// src/usecases/forum_usecase/create.reply.forum.usecase.ts

import { ForumReply } from "../../domain/entities/ForumReply.js";
import type { ForumGateway } from "../../domain/gateways/forum.gateway.js";

export interface CreateReplyForumInputDTO {
  postId: string;
  auteurId: string;
  contenu: string;
}

export class CreateReplyForumUseCase {
  private constructor(private readonly forumGateway: ForumGateway) {}

  public static create(forumGateway: ForumGateway): CreateReplyForumUseCase {
    return new CreateReplyForumUseCase(forumGateway);
  }

  public async execute(dto: CreateReplyForumInputDTO) {
    const post = await this.forumGateway.findById(dto.postId);
    if (!post) {
      throw new Error("Le post n'existe pas");
    }
    const reply = ForumReply.create(dto);
    const saved = await this.forumGateway.saveReply(reply);
    return saved.toPublic();
  }
}
