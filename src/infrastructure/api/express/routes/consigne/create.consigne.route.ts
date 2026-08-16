// src/infrastructure/api/express/routes/consigne/create.consigne.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { CreateConsigneUseCase } from "../../../../../usecases/consigne_usecase/create.consigne.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /consignes:
 *   post:
 *     summary: Publier une consigne / session de coaching (mentor)
 *     tags:
 *       - Consignes
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - titre
 *               - date
 *             properties:
 *               titre:
 *                 type: string
 *                 example: "Consigne : rendre l'exercice positionnement"
 *               description:
 *                 type: string
 *                 nullable: true
 *               date:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-06-28T23:59:00"
 *               type:
 *                 type: string
 *                 enum: [CONSIGNE, SESSION, RDV]
 *                 default: CONSIGNE
 *               apprenantId:
 *                 type: string
 *                 nullable: true
 *                 description: Cible un apprenant précis (optionnel)
 *               formationId:
 *                 type: string
 *                 nullable: true
 *                 description: Cible les apprenants inscrits à une formation (optionnel)
 *     responses:
 *       201:
 *         description: Consigne créée
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 */
export class CreateConsigneRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateConsigneUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CreateConsigneUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CreateConsigneRoute {
    return new CreateConsigneRoute("/consignes", HttpMethod.POST, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "MENTOR", "FORMATEUR", "PEDAGOGIQUE"]),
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

        if (!body.titre || String(body.titre).trim().length < 2) {
          res.status(400).json({ error: "Le titre doit contenir au moins 2 caractères" });
          return;
        }

        const date = new Date(body.date);
        if (isNaN(date.getTime())) {
          res.status(400).json({ error: "La date est invalide" });
          return;
        }

        const type = body.type ?? "CONSIGNE";
        if (!["CONSIGNE", "SESSION", "RDV"].includes(type)) {
          res.status(400).json({ error: "Le type doit être CONSIGNE, SESSION ou RDV" });
          return;
        }

        const result = await this.usecase.execute({
          titre: String(body.titre).trim(),
          titreMg: body.titreMg ? String(body.titreMg).trim() : null,
          description: body.description ? String(body.description).trim() : null,
          descriptionMg: body.descriptionMg ? String(body.descriptionMg).trim() : null,
          date: body.date,
          type,
          mentorId: user.sub,
          apprenantId: body.apprenantId ?? null,
          formationId: body.formationId ?? null,
        });

        res.status(201).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [CreateConsigneRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la création de la consigne" });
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
