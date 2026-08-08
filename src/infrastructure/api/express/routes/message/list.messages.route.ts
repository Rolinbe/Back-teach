// src/infrastructure/api/express/routes/message/list.messages.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListMessagesUseCase } from "../../../../../usecases/message_usecase/list.messages.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ListMessagesRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListMessagesUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListMessagesUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListMessagesRoute {
    return new ListMessagesRoute("/messages/avec/:userId", HttpMethod.GET, usecase, refreshTokenGateway);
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

        const { userId } = req.params;
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));

        if (!userId) {
          res.status(400).json({ error: "Le paramètre userId est requis" });
          return;
        }

        const result = await this.usecase.execute(user.sub, userId, page, limit);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ListMessagesRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération des messages" });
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
