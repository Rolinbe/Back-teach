// src/usecases/forum_usecase/list.post.forum.usecase.ts

import type { ForumGateway } from "../../domain/gateways/forum.gateway.js";

export class ListPostForumUseCase {
  private constructor(private readonly forumGateway: ForumGateway) {}

  public static create(forumGateway: ForumGateway): ListPostForumUseCase {
    return new ListPostForumUseCase(forumGateway);
  }

  public async execute(page = 1, limit = 20) {
    const safePage = Number.isInteger(page) && page > 0 ? page : 1;
    const safeLimit = Number.isInteger(limit) && limit > 0 && limit <= 100 ? limit : 20;
    const result = await this.forumGateway.list(safePage, safeLimit);
    return {
      posts: result.posts.map((p) => p.toPublic()),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  }
}
