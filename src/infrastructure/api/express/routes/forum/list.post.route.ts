// src/infrastructure/api/express/routes/forum/list.post.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListPostForumUseCase } from "../../../../../usecases/forum_usecase/list.post.forum.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ListPostRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListPostForumUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListPostForumUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListPostRoute {
    return new ListPostRoute("/forum", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;
        const result = await this.usecase.execute(page, limit);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ListPostRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération des posts" });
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
