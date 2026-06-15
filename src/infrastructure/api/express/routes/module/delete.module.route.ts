


/**
 * @swagger
 * /module/{id}:
 *   delete:
 *     summary: Supprimer une module
 *     tags: [Modules]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du module
 *     responses:
 *       200:
 *         description: Module supprimée avec succès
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

import { RequestHandler, Request, Response } from "express";
import { DeleteModuleUseCase } from "../../../../../usecases/module_usecase/delete.module.usecase";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { rbacMiddleware } from "../../middlewares/role.middleware";
import { HttpMethod, Route } from "../route";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway";

export class DeleteModuleRoute implements Route {

  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DeleteModuleUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DeleteModuleUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DeleteModuleRoute(
      "/module/:id",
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
          message: "Module supprimée avec succès"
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