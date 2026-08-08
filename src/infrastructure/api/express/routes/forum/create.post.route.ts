// src/infrastructure/api/express/routes/forum/create.post.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CreatePostForumUseCase } from "../../../../../usecases/forum_usecase/create.post.forum.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

export class CreatePostRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreatePostForumUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: CreatePostForumUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): CreatePostRoute {
    return new CreatePostRoute("/forum", HttpMethod.POST, usecase, refreshTokenGateway, auditService);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const user = (req as any).user;
        if (!user?.sub) {
          res.status(401).json({ error: "Non authentifié" });
          return;
        }

        const body = req.body ?? {};
        const result = await this.usecase.execute({
          auteurId: user.sub,
          titre: body.titre,
          contenu: body.contenu,
          tags: Array.isArray(body.tags) ? body.tags : [],
        });

        res.status(201).json({ success: true, data: result });

        void this.auditService?.log({
          userId: user.sub,
          action: "FORUM_POST_CREATE",
          cible: `post:${result.id}`,
          ip: req.ip || req.socket.remoteAddress || null,
          details: { titre: body.titre },
        });
      } catch (error: any) {
        console.error("❌ [CreatePostRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la publication du post" });
      }
    };
  }

  public getPath(): string {
    return this.path;
  }

  public getMethod(): HttpMethod {
    return this.method;
  }
}
