// src/infrastructure/api/express/routes/forum/toggle.like.post.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ToggleLikePostForumUseCase } from "../../../../../usecases/forum_usecase/toggle.like.post.forum.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ToggleLikePostRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ToggleLikePostForumUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ToggleLikePostForumUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ToggleLikePostRoute {
    return new ToggleLikePostRoute("/forum/:id/like", HttpMethod.POST, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        if (!id) {
          res.status(400).json({ error: "L'identifiant du post est requis" });
          return;
        }
        const like = req.body?.like === true;
        const result = await this.usecase.execute({
          postId: id,
          replyId: req.body?.replyId,
          like,
        });
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ToggleLikePostRoute] Erreur:", error.message);
        if (error.message?.includes("n'existe pas")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors du like" });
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
