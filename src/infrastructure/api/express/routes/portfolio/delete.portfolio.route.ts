// src/infrastructure/api/express/routes/portfolio/delete.portfolio.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DeletePortfolioUseCase } from "../../../../../usecases/portfolio_usecase/delete.portfolio.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

export class DeletePortfolioRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DeletePortfolioUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: DeletePortfolioUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): DeletePortfolioRoute {
    return new DeletePortfolioRoute("/portfolio/:id", HttpMethod.DELETE, usecase, refreshTokenGateway, auditService);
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

        const isModerator = ["ADMIN", "MENTOR", "FORMATEUR", "PEDAGOGIQUE"].includes(user.role);
        const result = await this.usecase.execute(id, user.sub, isModerator);
        res.status(200).json({ success: true, data: result });

        void this.auditService?.log({
          userId: user.sub,
          action: "PORTFOLIO_DELETE",
          cible: `project:${id}`,
          ip: req.ip || req.socket.remoteAddress || null,
        });
      } catch (error: any) {
        console.error("❌ [DeletePortfolioRoute] Erreur:", error.message);
        if (error.message?.includes("n'existe pas") || error.message?.includes("pas autorisé")) {
          res.status(403).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la suppression du projet" });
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
