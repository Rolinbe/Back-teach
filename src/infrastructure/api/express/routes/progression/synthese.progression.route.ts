// src/infrastructure/api/express/routes/progression/synthese.progression.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { SyntheseProgressionUseCase } from "../../../../../usecases/progression_usecase/synthese.progression.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /progression/synthese:
 *   get:
 *     summary: Synthèse de progression de l'utilisateur (graphiques, objectifs, historique)
 *     tags:
 *       - Progression
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Synthèse complète de la progression
 *       401:
 *         description: Non authentifié
 */
export class SyntheseProgressionRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: SyntheseProgressionUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: SyntheseProgressionUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): SyntheseProgressionRoute {
    return new SyntheseProgressionRoute(
      "/progression/synthese",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const user = (req as any).user;
        if (!user?.sub) {
          res.status(401).json({ success: false, error: "Non authentifié" });
          return;
        }

        const result = await this.usecase.execute(user.sub);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [SyntheseProgressionRoute] Erreur:", error.message);
        res.status(500).json({ success: false, error: "Erreur lors de la récupération de la progression" });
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
