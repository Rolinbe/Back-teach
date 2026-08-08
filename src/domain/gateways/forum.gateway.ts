// src/domain/gateways/forum.gateway.ts
import { PostForum } from "../entities/PostForum.js";
import { ForumReply } from "../entities/ForumReply.js";

export interface ForumGateway {
  save(post: PostForum): Promise<PostForum>;
  findById(id: string): Promise<PostForum | null>;
  list(page?: number, limit?: number): Promise<{ posts: PostForum[]; total: number; page: number; limit: number; totalPages: number }>;
  saveReply(reply: ForumReply): Promise<ForumReply>;
  findReplyById(id: string): Promise<ForumReply | null>;
  listReplies(postId: string): Promise<ForumReply[]>;
  incrementLikes(postId: string, delta: number): Promise<number>;
  incrementReplyLikes(replyId: string, delta: number): Promise<number>;
  moderatePost(postId: string, modere: boolean): Promise<void>;
  moderateReply(replyId: string, modere: boolean): Promise<void>;
  deletePost(postId: string): Promise<void>;
  deleteReply(replyId: string): Promise<void>;
}
