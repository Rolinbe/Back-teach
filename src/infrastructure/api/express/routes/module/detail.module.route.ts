import { RequestHandler, Request, Response } from "express";
import { GetDetailModuleUseCase } from "../../../../../usecases/module_usecase/detail.module.usecase";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { HttpMethod, Route } from "../route";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway";
/**
   * @swagger
   * /module/{id}:
   *   get:
   *     summary: Récupérer le détail d'une module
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
   *         description: Module trouvée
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
   *         description: Module introuvable
   *       500:
   *         description: Erreur serveur
   */



export class DetailModuleRoute implements Route {

  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: GetDetailModuleUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: GetDetailModuleUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DetailModuleRoute(
      "/module/:id",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway)// optionnel si public catalogue
    ];
  }

  public getHandler(): RequestHandler {

    return async (req: Request, res: Response) => {
      try {

        const { id } = req.params;

        if (!id) {
          return res.status(400).json({
            success: false,
            message: "ID module manquant"
          });
        }

        const module = await this.usecase.execute(id);

        return res.status(200).json({
          success: true,
          data: module.toPublic()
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