// src/infrastructure/api/express/routes/formation/submit.formation.route.ts
import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { SubmitFormationUseCase } from "../../../../../usecases/formation_usecase/submit.formation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @openapi
 * /formations/{id}/submit:
 *   post:
 *     tags:
 *       - Formation
 *     summary: Soumet une formation à la validation
 *     description: Soumet une formation BROUILLON ou RECTIFIE pour validation (statut EN_REVUE). ADMIN, PEDAGOGIQUE, FORMATEUR uniquement.
 *     security:
 *        - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la formation
 *         schema:
 *           type: string
 *
 *     responses:
 *       200:
 *         description: Formation soumise avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *
 *       400:
 *         description: "Erreur de validation (ex: pas assez de modules)"
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Non autorisé
 *       404:
 *         description: Formation introuvable
 *       500:
 *         description: Erreur serveur
 */

export class SubmitFormationRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: SubmitFormationUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: SubmitFormationUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): SubmitFormationRoute {
    return new SubmitFormationRoute(
      "/formations/:id/submit",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const formationId = req.params.id;

        if (!formationId) {
          res.status(400).json({
            success: false,
            message: "formationId manquant"
          });
          return;
        }

        const result = await this.usecase.execute(formationId);

        res.status(200).json({
          success: true,
          message: "Formation soumise à la validation",
          data: result.toPublic ? result.toPublic() : result
        });
      } catch (error: any) {
        console.error("SubmitFormationRoute error:", error?.message);

        if (error?.message?.includes("introuvable")) {
          res.status(404).json({
            success: false,
            message: error.message
          });
          return;
        }

        res.status(400).json({
          success: false,
          message: error?.message || "Erreur lors de la soumission de la formation"
        });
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
