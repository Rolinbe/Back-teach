// src/infrastructure/api/express/routes/portfolio/create.portfolio.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CreatePortfolioUseCase } from "../../../../../usecases/portfolio_usecase/create.portfolio.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

export class CreatePortfolioRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreatePortfolioUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: CreatePortfolioUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): CreatePortfolioRoute {
    return new CreatePortfolioRoute("/portfolio", HttpMethod.POST, usecase, refreshTokenGateway, auditService);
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

        const body = req.body ?? {};
        const result = await this.usecase.execute({
          userId: user.sub,
          titre: body.titre,
          description: body.description,
          url: body.url,
          imageUrl: body.imageUrl,
          tags: Array.isArray(body.tags) ? body.tags : [],
          estPublic: body.estPublic,
        });

        res.status(201).json({ success: true, data: result });

        void this.auditService?.log({
          userId: user.sub,
          action: "PORTFOLIO_CREATE",
          cible: `project:${result.id}`,
          ip: req.ip || req.socket.remoteAddress || null,
          details: { titre: body.titre },
        });
      } catch (error: any) {
        console.error("❌ [CreatePortfolioRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la création du projet" });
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
