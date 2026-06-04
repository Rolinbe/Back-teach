import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { UpdateFormationUseCase } from "../../../../../usecases/formaation_usecase/update.formation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

import type {
  Volet,
  FormationNiveau
} from "../../../../../shared/constant.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";



/**
 * @openapi
 * /formations/{id}:
 *   patch:
 *     tags:
 *       - Formation
 *     summary: Mise à jour d'une formation
 *     description: Met à jour une formation existante (ADMIN, PEDAGOGIQUE, FORMATEUR uniquement)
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titre:
 *                 type: string
 *                 example: "Formation TypeScript Avancé"
 *               description:
 *                 type: string
 *                 example: "Apprendre TypeScript proprement"
 *               objectifs:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Comprendre TS", "Clean Architecture"]
 *               volet:
 *                 type: string
 *                 enum: [DEV, DESIGN, BUSINESS]
 *               niveau:
 *                 type: string
 *                 enum: [DEBUTANT, INTERMEDIAIRE, AVANCE]
 *               dureeEstimee:
 *                 type: number
 *                 example: 120
 *               imageUrl:
 *                 type: string
 *                 nullable: true
 *               previewUrl:
 *                 type: string
 *                 nullable: true
 *
 *     responses:
 *       200:
 *         description: Formation mise à jour avec succès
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
 *         description: Erreur de validation
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Non autorisé
 *       500:
 *         description: Erreur serveur
 */

export class UpdateFormationRoute implements Route {

  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdateFormationUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: UpdateFormationUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new UpdateFormationRoute(
      "/formations/:id",
      HttpMethod.PATCH,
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

    return async (req: Request, res: Response) => {
      try {

        const formationId = req.params.id;
   

if (!formationId) {
  return res.status(400).json({
    success: false,
    message: "formationId manquant"
  });
}

        const {
          titre,
          description,
          objectifs,
          volet,
          niveau,
          dureeEstimee,
          imageUrl,
          previewUrl
        } = req.body;

        const result = await this.usecase.execute({
          formationId,

          titre,
          description,
          objectifs,
          volet: volet as Volet,
          niveau: niveau as FormationNiveau,
          dureeEstimee,

          imageUrl,
          previewUrl
        });

        return res.status(200).json({
          success: true,
          message: "Formation mise à jour avec succès",
          data: result.toPublic()
        });

      } catch (error: any) {

        return res.status(400).json({
          success: false,
          message: error.message || "Erreur lors de la mise à jour"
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