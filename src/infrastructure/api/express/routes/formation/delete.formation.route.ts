import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { DeleteFormationUseCase } from "../../../../../usecases/formation_usecase/delete.formation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";


/**
 * @swagger
 * /formations/{id}:
 *   delete:
 *     summary: Supprimer une formation
 *     tags: [Formation]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la formation
 *     responses:
 *       200:
 *         description: Formation supprimée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400:
 *         description: Erreur de validation
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Non autorisé
 *       500:
 *         description: Erreur serveur
 */

export class DeleteFormationRoute implements Route {

  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DeleteFormationUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DeleteFormationUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DeleteFormationRoute(
      "/formations/:id",
      HttpMethod.DELETE,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE","FORMATEUR","MENTOR"])
    ];
  }

  public getHandler(): RequestHandler {

    return async (req: Request, res: Response) => {
      try {

        const id = req.params.id;

        if (!id) {
          return res.status(400).json({
            success: false,
            message: "ID manquant"
          });
        }

        await this.usecase.execute(id);

        return res.status(200).json({
          success: true,
          message: "Formation supprimée avec succès"
        });

      } catch (error: any) {

        return res.status(400).json({
          success: false,
          message: error.message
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