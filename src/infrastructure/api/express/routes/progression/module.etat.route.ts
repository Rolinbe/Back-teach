// src/infrastructure/api/express/routes/progression/module.etat.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { ProgressionGateway } from "../../../../../domain/gateways/progression.gateway.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /progression/module/{moduleId}/etat:
 *   get:
 *     summary: État de la machine d'état d'un module pour l'apprenant connecté
 *     tags:
 *       - Progression
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: moduleId
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: État du module (EN_COURS, BLOQUE, EN_ATTENTE_VALIDATION, TERMINE)
 *       401:
 *         description: Non authentifié
 */
export class ModuleEtatRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly progressionGateway: ProgressionGateway,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    progressionGateway: ProgressionGateway,
    refreshTokenGateway: RefreshTokenGateway
  ): ModuleEtatRoute {
    return new ModuleEtatRoute(
      "/progression/module/:moduleId/etat",
      HttpMethod.GET,
      progressionGateway,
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

        const moduleId = req.params.moduleId;
        if (!moduleId) {
          res.status(400).json({ success: false, error: "moduleId manquant" });
          return;
        }

        const etat = await this.progressionGateway.getModuleEtat(
          user.sub,
          moduleId
        );
        res.status(200).json({ success: true, data: etat });
      } catch (error: any) {
        console.error("❌ [ModuleEtatRoute] Erreur:", error.message);
        res
          .status(500)
          .json({ success: false, error: "Erreur lors de la récupération de l'état du module" });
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
