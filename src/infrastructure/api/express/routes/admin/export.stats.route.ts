// src/infrastructure/api/express/routes/admin/export.stats.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ExportStatsUseCase } from "../../../../../usecases/stats_usecase/export.stats.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ExportStatsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ExportStatsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ExportStatsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ExportStatsRoute {
    return new ExportStatsRoute("/admin/stats/export.csv", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE"]),
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const csv = await this.usecase.execute();

        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="teach-statistiques-${new Date().toISOString().slice(0, 10)}.csv"`
        );
        res.status(200).send(csv);
      } catch (error: any) {
        console.error("❌ [ExportStatsRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de l'export des statistiques" });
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
