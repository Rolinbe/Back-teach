// src/infrastructure/api/express/routes/coach/create.feedback.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { CreateFeedbackUseCase } from "../../../../../usecases/coach_usecase/create.feedback.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /coach/feedbacks:
 *   post:
 *     summary: Envoyer un retour personnalisé à un apprenant
 *     tags:
 *       - Coach
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - apprenantId
 *               - contenu
 *             properties:
 *               apprenantId:
 *                 type: string
 *               formationId:
 *                 type: string
 *                 nullable: true
 *               contenu:
 *                 type: string
 *     responses:
 *       201:
 *         description: Feedback créé
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Permissions insuffisantes
 */
export class CreateFeedbackRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateFeedbackUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CreateFeedbackUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CreateFeedbackRoute {
    return new CreateFeedbackRoute("/coach/feedbacks", HttpMethod.POST, usecase, refreshTokenGateway);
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

        const body = req.body ?? {};
        if (!body.contenu || String(body.contenu).trim().length < 3) {
          res.status(400).json({ error: "Le feedback doit contenir au moins 3 caractères" });
          return;
        }
        if (!body.apprenantId) {
          res.status(400).json({ error: "L'apprenant est requis" });
          return;
        }

        const result = await this.usecase.execute({
          coachId: user.sub,
          apprenantId: String(body.apprenantId),
          formationId: body.formationId ? String(body.formationId) : null,
          contenu: String(body.contenu).trim(),
        });

        res.status(201).json({ success: true, data: result });
      } catch (error: any) {
        const isBusiness = error?.message?.includes("pas lié");
        res.status(isBusiness ? 400 : 500).json({ error: error.message || "Erreur lors de l'envoi du feedback" });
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
