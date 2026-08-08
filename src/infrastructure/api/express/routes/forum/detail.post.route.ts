// src/infrastructure/api/express/routes/forum/detail.post.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DetailPostForumUseCase } from "../../../../../usecases/forum_usecase/detail.post.forum.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class DetailPostRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailPostForumUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: DetailPostForumUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): DetailPostRoute {
    return new DetailPostRoute("/forum/:id", HttpMethod.GET, usecase, refreshTokenGateway);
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
        const result = await this.usecase.execute(id);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [DetailPostRoute] Erreur:", error.message);
        if (error.message?.includes("n'existe pas")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la récupération du post" });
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
