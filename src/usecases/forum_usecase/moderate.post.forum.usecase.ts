// src/usecases/forum_usecase/moderate.post.forum.usecase.ts

import type { ForumGateway } from "../../domain/gateways/forum.gateway.js";

export interface ModerateForumInputDTO {
  postId?: string | undefined;
  replyId?: string | undefined;
  action: "hide" | "delete";
}

export class ModerateForumUseCase {
  private constructor(private readonly forumGateway: ForumGateway) {}

  public static create(forumGateway: ForumGateway): ModerateForumUseCase {
    return new ModerateForumUseCase(forumGateway);
  }

  public async execute(dto: ModerateForumInputDTO) {
    if (dto.replyId) {
      const reply = await this.forumGateway.findReplyById(dto.replyId);
      if (!reply) {
        throw new Error("La réponse n'existe pas");
      }
      if (dto.action === "delete") {
        await this.forumGateway.deleteReply(dto.replyId);
      } else {
        await this.forumGateway.moderateReply(dto.replyId, true);
      }
      return { id: dto.replyId, type: "reply", action: dto.action };
    }

    if (!dto.postId) {
      throw new Error("Le post est requis");
    }
    const post = await this.forumGateway.findById(dto.postId);
    if (!post) {
      throw new Error("Le post n'existe pas");
    }
    if (dto.action === "delete") {
      await this.forumGateway.deletePost(dto.postId);
    } else {
      await this.forumGateway.moderatePost(dto.postId, true);
    }
    return { id: dto.postId, type: "post", action: dto.action };
  }
}
