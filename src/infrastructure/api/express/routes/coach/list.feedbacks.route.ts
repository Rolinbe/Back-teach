// src/infrastructure/api/express/routes/coach/list.feedbacks.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { ListFeedbacksUseCase } from "../../../../../usecases/coach_usecase/list.feedbacks.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /coach/feedbacks:
 *   get:
 *     summary: Retours envoyés par le coach
 *     tags:
 *       - Coach
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Liste des retours envoyés
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Permissions insuffisantes
 */
export class ListFeedbacksRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListFeedbacksUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListFeedbacksUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListFeedbacksRoute {
    return new ListFeedbacksRoute("/coach/feedbacks", HttpMethod.GET, usecase, refreshTokenGateway);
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
        console.error("❌ [ListFeedbacksRoute] Erreur:", error.message);
        res.status(500).json({ error: error.message || "Erreur lors de la récupération des retours" });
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
