// src/usecases/forum_usecase/toggle.like.post.forum.usecase.ts

import type { ForumGateway } from "../../domain/gateways/forum.gateway.js";

export interface ToggleLikePostForumInputDTO {
  postId: string;
  replyId?: string | undefined;
  like: boolean;
}

export class ToggleLikePostForumUseCase {
  private constructor(private readonly forumGateway: ForumGateway) {}

  public static create(forumGateway: ForumGateway): ToggleLikePostForumUseCase {
    return new ToggleLikePostForumUseCase(forumGateway);
  }

  public async execute(dto: ToggleLikePostForumInputDTO) {
    const delta = dto.like ? 1 : -1;

    if (dto.replyId) {
      const reply = await this.forumGateway.findReplyById(dto.replyId);
      if (!reply) {
        throw new Error("La réponse n'existe pas");
      }
      const likes = await this.forumGateway.incrementReplyLikes(dto.replyId, delta);
      return { id: dto.replyId, likes: Math.max(0, likes), type: "reply" };
    }

    const post = await this.forumGateway.findById(dto.postId);
    if (!post) {
      throw new Error("Le post n'existe pas");
    }
    const likes = await this.forumGateway.incrementLikes(dto.postId, delta);
    return { id: dto.postId, likes: Math.max(0, likes), type: "post" };
  }
}
