// src/infrastructure/api/express/routes/coach/list.my.feedbacks.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { ListMyFeedbacksUseCase } from "../../../../../usecases/coach_usecase/list.my.feedbacks.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /coach/feedbacks/moi:
 *   get:
 *     summary: Retours personnalisés reçus par l'apprenant
 *     tags:
 *       - Coach
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Liste des retours reçus par l'apprenant connecté
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Permissions insuffisantes
 */
export class ListMyFeedbacksRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListMyFeedbacksUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListMyFeedbacksUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListMyFeedbacksRoute {
    return new ListMyFeedbacksRoute("/coach/feedbacks/moi", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ABONNE"]),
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
        console.error("❌ [ListMyFeedbacksRoute] Erreur:", error.message);
        res.status(500).json({ error: error.message || "Erreur lors de la récupération de vos retours" });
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
