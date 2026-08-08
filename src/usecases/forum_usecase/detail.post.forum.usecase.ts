// src/usecases/forum_usecase/detail.post.forum.usecase.ts

import type { ForumGateway } from "../../domain/gateways/forum.gateway.js";

export class DetailPostForumUseCase {
  private constructor(private readonly forumGateway: ForumGateway) {}

  public static create(forumGateway: ForumGateway): DetailPostForumUseCase {
    return new DetailPostForumUseCase(forumGateway);
  }

  public async execute(postId: string) {
    const post = await this.forumGateway.findById(postId);
    if (!post) {
      throw new Error("Le post n'existe pas");
    }
    const replies = await this.forumGateway.listReplies(postId);
    return {
      ...post.toPublic(),
      replies: replies.map((r) => r.toPublic()),
    };
  }
}
