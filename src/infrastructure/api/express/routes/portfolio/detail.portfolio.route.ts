// src/infrastructure/api/express/routes/portfolio/detail.portfolio.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DetailPortfolioUseCase } from "../../../../../usecases/portfolio_usecase/detail.portfolio.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class DetailPortfolioRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailPortfolioUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: DetailPortfolioUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): DetailPortfolioRoute {
    return new DetailPortfolioRoute("/portfolio/:id", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        if (!id) {
          res.status(400).json({ error: "L'identifiant du projet est requis" });
          return;
        }
        const result = await this.usecase.execute(id);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [DetailPortfolioRoute] Erreur:", error.message);
        if (error.message?.includes("n'existe pas")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la récupération du projet" });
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
