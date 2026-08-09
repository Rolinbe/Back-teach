// src/infrastructure/api/express/routes/coach/search.apprenants.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { SearchApprenantsUseCase } from "../../../../../usecases/coach_usecase/search.apprenants.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /coach/apprenants/recherche:
 *   get:
 *     summary: Rechercher des apprenants (annuaire) pour les lier à son suivi
 *     tags: [Coach]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Liste d'apprenants actifs correspondants }
 */
export class SearchApprenantsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: SearchApprenantsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: SearchApprenantsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): SearchApprenantsRoute {
    return new SearchApprenantsRoute(
      "/coach/apprenants/recherche",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "MENTOR", "FORMATEUR"]),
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

        const q = typeof req.query.q === "string" ? req.query.q : "";
        const result = await this.usecase.execute(q);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [SearchApprenantsRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la recherche" });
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
