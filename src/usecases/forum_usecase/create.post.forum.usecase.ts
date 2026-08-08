// src/usecases/forum_usecase/create.post.forum.usecase.ts

import { PostForum } from "../../domain/entities/PostForum.js";
import type { ForumGateway } from "../../domain/gateways/forum.gateway.js";

export interface CreatePostForumInputDTO {
  auteurId: string;
  titre: string;
  contenu: string;
  tags?: string[];
}

export class CreatePostForumUseCase {
  private constructor(private readonly forumGateway: ForumGateway) {}

  public static create(forumGateway: ForumGateway): CreatePostForumUseCase {
    return new CreatePostForumUseCase(forumGateway);
  }

  public async execute(dto: CreatePostForumInputDTO) {
    const post = PostForum.create(dto);
    const saved = await this.forumGateway.save(post);
    return saved.toPublic();
  }
}
