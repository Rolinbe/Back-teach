// src/infrastructure/api/express/routes/consigne/list.consigne.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { ListConsigneUseCase } from "../../../../../usecases/consigne_usecase/list.consigne.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /consignes:
 *   get:
 *     summary: Lister les consignes visibles par l'utilisateur connecté
 *     description: >
 *       - Mentor / Formateur / Admin : ses propres consignes publiées.
 *       - Apprenant : consignes qui le ciblent, consignes de ses formations et consignes globales.
 *     tags:
 *       - Consignes
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Liste des consignes
 *       401:
 *         description: Non authentifié
 */
export class ListConsigneRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListConsigneUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListConsigneUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListConsigneRoute {
    return new ListConsigneRoute("/consignes", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const user = (req as any).user;
        if (!user?.sub) {
          res.status(401).json({ error: "Non authentifié" });
          return;
        }

        const result = await this.usecase.execute(user.sub, user.role);

        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ListConsigneRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération des consignes" });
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
