// src/infrastructure/api/express/routes/coach/list.apprenants.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { ListApprenantsUseCase } from "../../../../../usecases/coach_usecase/list.apprenants.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /coach/apprenants:
 *   get:
 *     summary: Liste des apprenants suivis par le coach
 *     description: Retourne les apprenants liés au coach (consignes ou inscriptions aux formations créées par le coach) avec leur progression.
 *     tags:
 *       - Coach
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Liste des apprenants
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Permissions insuffisantes
 */
export class ListApprenantsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListApprenantsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListApprenantsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListApprenantsRoute {
    return new ListApprenantsRoute("/coach/apprenants", HttpMethod.GET, usecase, refreshTokenGateway);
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

        const result = await this.usecase.execute(user.sub);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ListApprenantsRoute] Erreur:", error.message);
        res.status(500).json({ error: error.message || "Erreur lors de la récupération des apprenants" });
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
