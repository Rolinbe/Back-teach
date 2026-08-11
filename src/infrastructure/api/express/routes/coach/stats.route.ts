// src/infrastructure/api/express/routes/coach/stats.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { CoachStatsUseCase } from "../../../../../usecases/coach_usecase/coach.stats.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class CoachStatsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CoachStatsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CoachStatsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CoachStatsRoute {
    return new CoachStatsRoute("/coach/stats", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "MENTOR"]),
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const user = (req as any).user;
        if (!user?.sub) {
          res.status(401).json({ error: "Non authentifié" });
          return;
        }
        const stats = await this.usecase.execute(user.sub);
        res.status(200).json({ success: true, data: stats });
      } catch (error: any) {
        console.error("❌ [CoachStatsRoute] Erreur:", error?.message);
        res.status(500).json({ error: error?.message || "Erreur lors du calcul des statistiques" });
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
