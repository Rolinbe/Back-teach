// src/infrastructure/repositories/forum.repository.ts

import type { PrismaClient } from "@prisma/client";

import { PostForum } from "../../domain/entities/PostForum.js";
import { ForumReply } from "../../domain/entities/ForumReply.js";
import type { ForumGateway } from "../../domain/gateways/forum.gateway.js";
import { withRetry } from "./prisma.util.js";

const auteurSelect = {
  select: {
    id: true,
    prenom: true,
    nom: true,
    pseudo: true,
  },
} as const;

export class ForumRepositoryPrisma implements ForumGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new ForumRepositoryPrisma(prisma);
  }

  private toPostDomain(raw: any): PostForum {
    return PostForum.reconstitute({
      id: raw.id,
      auteurId: raw.auteurId,
      titre: raw.titre,
      contenu: raw.contenu,
      tags: raw.tags ?? [],
      likes: raw.likes,
      signale: raw.signale,
      modere: raw.modere,
      auteur: raw.auteur
        ? { id: raw.auteur.id, prenom: raw.auteur.prenom, nom: raw.auteur.nom, pseudo: raw.auteur.pseudo }
        : null,
      replies: raw.replies?.map((r: any) => this.toReplyDomain(r)),
      nbReplies: raw._count?.replies ?? undefined,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  private toReplyDomain(raw: any): ForumReply {
    return ForumReply.reconstitute({
      id: raw.id,
      postId: raw.postId,
      auteurId: raw.auteurId,
      contenu: raw.contenu,
      likes: raw.likes,
      signale: raw.signale,
      modere: raw.modere,
      auteur: raw.auteur
        ? { id: raw.auteur.id, prenom: raw.auteur.prenom, nom: raw.auteur.nom, pseudo: raw.auteur.pseudo }
        : null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  public async save(post: PostForum): Promise<PostForum> {
    return withRetry(async () => {
      const created = await this.prisma.postForum.create({
        data: {
          id: post.id,
          auteurId: post.auteurId,
          titre: post.titre,
          contenu: post.contenu,
          tags: post.tags,
        },
        include: { auteur: auteurSelect, _count: { select: { replies: true } } },
      });
      return this.toPostDomain(created);
    });
  }

  public async findById(id: string): Promise<PostForum | null> {
    return withRetry(async () => {
      const raw = await this.prisma.postForum.findUnique({
        where: { id },
        include: {
          auteur: auteurSelect,
          replies: {
            include: { auteur: auteurSelect },
            orderBy: { createdAt: "asc" as const },
          },
          _count: { select: { replies: true } },
        },
      });
      return raw ? this.toPostDomain(raw) : null;
    });
  }

  public async list(page = 1, limit = 20): Promise<{
    posts: PostForum[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return withRetry(async () => {
      const total = await this.prisma.postForum.count();
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const raw = await this.prisma.postForum.findMany({
        include: {
          auteur: auteurSelect,
          _count: { select: { replies: true } },
        },
        orderBy: { createdAt: "desc" as const },
        skip: (page - 1) * limit,
        take: limit,
      });
      return {
        posts: raw.map((p) => this.toPostDomain(p)),
        total,
        page,
        limit,
        totalPages,
      };
    });
  }

  public async saveReply(reply: ForumReply): Promise<ForumReply> {
    return withRetry(async () => {
      const post = await this.prisma.postForum.findUnique({ where: { id: reply.postId } });
      if (!post) {
        throw new Error("Le post n'existe pas");
      }
      const created = await this.prisma.forumReply.create({
        data: {
          id: reply.id,
          postId: reply.postId,
          auteurId: reply.auteurId,
          contenu: reply.contenu,
        },
        include: { auteur: auteurSelect },
      });
      return this.toReplyDomain(created);
    });
  }

  public async findReplyById(id: string): Promise<ForumReply | null> {
    return withRetry(async () => {
      const raw = await this.prisma.forumReply.findUnique({
        where: { id },
        include: { auteur: auteurSelect },
      });
      return raw ? this.toReplyDomain(raw) : null;
    });
  }

  public async listReplies(postId: string): Promise<ForumReply[]> {
    return withRetry(async () => {
      const raw = await this.prisma.forumReply.findMany({
        where: { postId },
        include: { auteur: auteurSelect },
        orderBy: { createdAt: "asc" as const },
      });
      return raw.map((r) => this.toReplyDomain(r));
    });
  }

  public async incrementLikes(postId: string, delta: number): Promise<number> {
    return withRetry(async () => {
      const updated = await this.prisma.postForum.update({
        where: { id: postId },
        data: { likes: { increment: delta } },
      });
      return updated.likes;
    });
  }

  public async incrementReplyLikes(replyId: string, delta: number): Promise<number> {
    return withRetry(async () => {
      const updated = await this.prisma.forumReply.update({
        where: { id: replyId },
        data: { likes: { increment: delta } },
      });
      return updated.likes;
    });
  }

  public async moderatePost(postId: string, modere: boolean): Promise<void> {
    return withRetry(async () => {
      await this.prisma.postForum.update({ where: { id: postId }, data: { modere, signale: false } });
    });
  }

  public async moderateReply(replyId: string, modere: boolean): Promise<void> {
    return withRetry(async () => {
      await this.prisma.forumReply.update({ where: { id: replyId }, data: { modere, signale: false } });
    });
  }

  public async deletePost(postId: string): Promise<void> {
    return withRetry(async () => {
      await this.prisma.postForum.delete({ where: { id: postId } });
    });
  }

  public async deleteReply(replyId: string): Promise<void> {
    return withRetry(async () => {
      await this.prisma.forumReply.delete({ where: { id: replyId } });
    });
  }
}
