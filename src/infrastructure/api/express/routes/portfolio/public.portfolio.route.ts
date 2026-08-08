// src/infrastructure/api/express/routes/portfolio/public.portfolio.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListPortfolioUseCase } from "../../../../../usecases/portfolio_usecase/list.portfolio.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class PublicPortfolioRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListPortfolioUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListPortfolioUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): PublicPortfolioRoute {
    return new PublicPortfolioRoute("/portfolio/public", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 12;
        const result = await this.usecase.listPublic(page, limit);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [PublicPortfolioRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération du portfolio" });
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
