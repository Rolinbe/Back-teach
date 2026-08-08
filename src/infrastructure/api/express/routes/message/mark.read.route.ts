// src/infrastructure/api/express/routes/message/mark.read.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { MarkMessageReadUseCase } from "../../../../../usecases/message_usecase/mark.read.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class MarkMessageReadRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: MarkMessageReadUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: MarkMessageReadUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): MarkMessageReadRoute {
    return new MarkMessageReadRoute("/messages/lus", HttpMethod.POST, usecase, refreshTokenGateway);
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

        const { avecUserId } = req.body ?? {};
        if (!avecUserId) {
          res.status(400).json({ error: "Le champ avecUserId est requis" });
          return;
        }

        const result = await this.usecase.execute(user.sub, avecUserId);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [MarkMessageReadRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors du marquage des messages" });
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
