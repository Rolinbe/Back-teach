// src/infrastructure/api/express/routes/admin/insertion.rapport.export.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { InsertionRapportUseCase } from "../../../../../usecases/stats_usecase/insertion.rapport.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class InsertionRapportExportRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: InsertionRapportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: InsertionRapportUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): InsertionRapportExportRoute {
    return new InsertionRapportExportRoute(
      "/admin/analytics/insertion/export.csv",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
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
        const periode = typeof req.query.periode === "string" ? req.query.periode : undefined;
        const rapport = await this.usecase.execute(periode);
        const csv = this.usecase.toCsv(rapport);

        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="teach-rapport-insertion-${new Date().toISOString().slice(0, 10)}.csv"`
        );
        res.status(200).send(csv);
      } catch (error: any) {
        console.error("❌ [InsertionRapportExportRoute] Erreur:", error.message);
        res.status(400).json({ success: false, error: error.message || "Erreur lors de l'export du rapport d'insertion" });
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
