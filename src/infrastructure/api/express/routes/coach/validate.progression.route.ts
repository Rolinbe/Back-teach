// src/infrastructure/api/express/routes/coach/validate.progression.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { ValidateProgressionUseCase } from "../../../../../usecases/coach_usecase/validate.progression.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /coach/progressions/{id}/validation:
 *   patch:
 *     summary: Valider ou révoquer la validation de niveau d'un apprenant
 *     description: Le mentor valide manuellement les compétences acquises d'un apprenant sur une formation.
 *     tags:
 *       - Coach
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               valide:
 *                 type: boolean
 *                 description: true pour valider, false pour révoquer
 *               niveau:
 *                 type: string
 *                 enum: [NON_DEMARRE, DEBUTANT, INTERMEDIAIRE, AVANCE, COMPLETE]
 *     responses:
 *       200:
 *         description: Progression mise à jour
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Permissions insuffisantes
 *       404:
 *         description: Progression introuvable
 */
export class ValidateProgressionRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ValidateProgressionUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ValidateProgressionUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ValidateProgressionRoute {
    return new ValidateProgressionRoute(
      "/coach/progressions/:id/validation",
      HttpMethod.PATCH,
      usecase,
      refreshTokenGateway
    );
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

        const progressionId = req.params.id;
        if (!progressionId) {
          res.status(400).json({ error: "L'ID de la progression est requis" });
          return;
        }

        const valide = req.body?.valide;
        if (typeof valide !== "boolean") {
          res.status(400).json({ error: "Le champ 'valide' (booléen) est requis" });
          return;
        }

        const result = await this.usecase.execute(user.sub, progressionId, {
          valide,
          niveau: typeof req.body?.niveau === "string" ? req.body.niveau : undefined,
        });
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        const notFound = error?.message?.includes("introuvable");
        res.status(notFound ? 404 : 500).json({
          error: error.message || "Erreur lors de la validation de la progression",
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
