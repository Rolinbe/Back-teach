// src/infrastructure/api/express/routes/gamification/classement.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { GamificationClassementUseCase } from "../../../../../usecases/gamification_usecase/classement.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class GamificationClassementRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: GamificationClassementUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: GamificationClassementUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): GamificationClassementRoute {
    return new GamificationClassementRoute("/gamification/classement", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const result = await this.usecase.execute(limit);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [GamificationClassementRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération du classement" });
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
