// src/infrastructure/api/express/routes/cours/mark.vu.cours.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { MarkCoursVuUseCase } from "../../../../../usecases/cours_usecase/mark.cours.vu.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /cours/{id}/vu:
 *   post:
 *     summary: Marque un cours comme "lu" par l'utilisateur connecté
 *     tags:
 *       - Cours
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Cours marqué comme lu
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     coursId:
 *                       type: string
 *                     lu:
 *                       type: boolean
 *                     pourcentage:
 *                       type: number
 *       400:
 *         description: ID invalide
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Cours non trouvé
 */
export class MarkCoursVuRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: MarkCoursVuUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: MarkCoursVuUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): MarkCoursVuRoute {
    return new MarkCoursVuRoute(
      "/cours/:id/vu",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const user = (req as any).user;

        if (!id) {
          res.status(400).json({ success: false, error: "L'ID du cours est requis" });
          return;
        }

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ success: false, error: "Format d'UUID invalide" });
          return;
        }

        if (!user || !user.sub) {
          res.status(401).json({ success: false, error: "Authentification requise" });
          return;
        }

        const data = await this.usecase.execute(id, user.sub);

        res.status(200).json({ success: true, data });
      } catch (error: any) {
        console.error("MarkCoursVuRoute error:", error);

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ success: false, error: error.message });
          return;
        }

        res.status(500).json({
          success: false,
          error: error.message || "Erreur serveur lors du marquage du cours",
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
