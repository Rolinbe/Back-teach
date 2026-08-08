// src/infrastructure/api/express/routes/forum/create.reply.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CreateReplyForumUseCase } from "../../../../../usecases/forum_usecase/create.reply.forum.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

export class CreateReplyRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateReplyForumUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: CreateReplyForumUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): CreateReplyRoute {
    return new CreateReplyRoute("/forum/:id/replies", HttpMethod.POST, usecase, refreshTokenGateway, auditService);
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

        const { id } = req.params;
        if (!id) {
          res.status(400).json({ error: "L'identifiant du post est requis" });
          return;
        }
        const contenu = req.body?.contenu;
        if (!contenu) {
          res.status(400).json({ error: "Le contenu de la réponse est requis" });
          return;
        }

        const result = await this.usecase.execute({
          postId: id,
          auteurId: user.sub,
          contenu,
        });

        res.status(201).json({ success: true, data: result });

        void this.auditService?.log({
          userId: user.sub,
          action: "FORUM_REPLY_CREATE",
          cible: `post:${id}`,
          ip: req.ip || req.socket.remoteAddress || null,
        });
      } catch (error: any) {
        console.error("❌ [CreateReplyRoute] Erreur:", error.message);
        if (error.message?.includes("n'existe pas")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la création de la réponse" });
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
