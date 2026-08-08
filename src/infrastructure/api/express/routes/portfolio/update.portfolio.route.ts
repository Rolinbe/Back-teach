// src/infrastructure/api/express/routes/portfolio/update.portfolio.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { UpdatePortfolioUseCase } from "../../../../../usecases/portfolio_usecase/update.portfolio.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

export class UpdatePortfolioRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdatePortfolioUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: UpdatePortfolioUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): UpdatePortfolioRoute {
    return new UpdatePortfolioRoute("/portfolio/:id", HttpMethod.PATCH, usecase, refreshTokenGateway, auditService);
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

        const { id } = req.params;
        if (!id) {
          res.status(400).json({ error: "L'identifiant du projet est requis" });
          return;
        }

        const body = req.body ?? {};
        const result = await this.usecase.execute({
          id,
          userId: user.sub,
          titre: body.titre,
          description: body.description,
          url: body.url,
          imageUrl: body.imageUrl,
          tags: Array.isArray(body.tags) ? body.tags : undefined,
          estPublic: body.estPublic,
        });

        res.status(200).json({ success: true, data: result });

        void this.auditService?.log({
          userId: user.sub,
          action: "PORTFOLIO_UPDATE",
          cible: `project:${id}`,
          ip: req.ip || req.socket.remoteAddress || null,
        });
      } catch (error: any) {
        console.error("❌ [UpdatePortfolioRoute] Erreur:", error.message);
        if (error.message?.includes("n'existe pas") || error.message?.includes("pas autorisé")) {
          res.status(403).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la mise à jour du projet" });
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
