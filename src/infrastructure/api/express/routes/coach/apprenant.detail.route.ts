// src/infrastructure/api/express/routes/coach/apprenant.detail.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { ApprenantDetailUseCase } from "../../../../../usecases/coach_usecase/apprenant.detail.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /coach/apprenants/{id}:
 *   get:
 *     summary: Détail d'un apprenant suivi par le coach
 *     description: Progression par formation, consignes reçues et retours envoyés.
 *     tags:
 *       - Coach
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Détail de l'apprenant
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Permissions insuffisantes
 *       404:
 *         description: Apprenant introuvable
 */
export class ApprenantDetailRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ApprenantDetailUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ApprenantDetailUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ApprenantDetailRoute {
    return new ApprenantDetailRoute("/coach/apprenants/:id", HttpMethod.GET, usecase, refreshTokenGateway);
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

        const apprenantId = req.params.id;
        if (!apprenantId) {
          res.status(400).json({ error: "L'ID de l'apprenant est requis" });
          return;
        }

        const result = await this.usecase.execute(user.sub, apprenantId);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        const notFound = error?.message?.includes("introuvable");
        res.status(notFound ? 404 : 500).json({ error: error.message || "Erreur lors de la récupération de l'apprenant" });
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
