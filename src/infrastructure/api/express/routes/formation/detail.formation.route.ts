import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { GetDetailFormationUseCase } from "../../../../../usecases/formaation_usecase/detail.formation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";



  /**
   * @swagger
   * /formations/{id}:
   *   get:
   *     summary: Récupérer le détail d'une formation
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
   *         description: Formation trouvée
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 data:
   *                   type: object
   *       404:
   *         description: Formation introuvable
   *       500:
   *         description: Erreur serveur
   */

export class DetailFormationRoute implements Route {

  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: GetDetailFormationUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: GetDetailFormationUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DetailFormationRoute(
      "/formations/:id",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway) // optionnel si public catalogue
    ];
  }

  public getHandler(): RequestHandler {

    return async (req: Request, res: Response) => {
      try {

        const { id } = req.params;

        if (!id) {
          return res.status(400).json({
            success: false,
            message: "ID formation manquant"
          });
        }

        const formation = await this.usecase.execute(id);

        return res.status(200).json({
          success: true,
          data: formation.toPublic()
        });

      } catch (error: any) {

        return res.status(404).json({
          success: false,
          message: error.message || "Erreur serveur"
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