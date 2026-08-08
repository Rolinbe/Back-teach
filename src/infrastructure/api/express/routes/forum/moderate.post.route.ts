// src/infrastructure/api/express/routes/forum/moderate.post.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ModerateForumUseCase } from "../../../../../usecases/forum_usecase/moderate.post.forum.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

export class ModeratePostRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ModerateForumUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: ModerateForumUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): ModeratePostRoute {
    return new ModeratePostRoute(
      "/forum/:id/moderation",
      HttpMethod.DELETE,
      usecase,
      refreshTokenGateway,
      auditService
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "MENTOR", "FORMATEUR", "PEDAGOGIQUE"]),
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const replyId = req.query.replyId ? String(req.query.replyId) : undefined;
        const result = await this.usecase.execute({
          postId: id,
          replyId,
          action: "delete",
        });
        res.status(200).json({ success: true, data: result });

        void this.auditService?.log({
          userId: (req as any).user?.sub,
          action: "FORUM_MODERATE",
          cible: replyId ? `reply:${replyId}` : `post:${id}`,
          ip: req.ip || req.socket.remoteAddress || null,
          details: { action: "delete" },
        });
      } catch (error: any) {
        console.error("❌ [ModeratePostRoute] Erreur:", error.message);
        if (error.message?.includes("n'existe pas")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la modération" });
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
