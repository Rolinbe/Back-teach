// src/infrastructure/api/express/routes/module/list.modules.by.formation.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { ListModulesByFormationUseCase } from "../../../../../usecases/module_usecase/list.moduleByFormation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { optionalAuthMiddleware } from "../../middlewares/optional.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /formations/{formationId}/modules:
 *   get:
 *     summary: Liste des modules d'une formation
 *     tags:
 *       - Modules
 *     parameters:
 *       - in: path
 *         name: formationId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Liste des modules
 *       404:
 *         description: Formation non trouvée
 */
export class ListModulesByFormationRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListModulesByFormationUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListModulesByFormationUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListModulesByFormationRoute {
    return new ListModulesByFormationRoute(
      "/formations/:formationId/modules",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    // Optionnel : on peut avoir une auth optionnelle pour les utilisateurs connectés
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { formationId } = req.params;
        const userId = (req as any).user?.sub;

        if (!formationId) {
          res.status(400).json({ success: false, error: "formationId requis" });
          return;
        }

        const result = await this.usecase.execute(formationId, userId);

        res.status(200).json({
          success: true,
          data: result
        });
      } catch (error: any) {
        if (error.message?.includes("non trouvée")) {
          res.status(404).json({ success: false, error: error.message });
          return;
        }
        res.status(500).json({ success: false, error: error.message });
      }
    };
  }

  public getPath(): string { return this.path; }
  public getMethod(): HttpMethod { return this.method; }
}