// src/infrastructure/api/express/routes/cours/save.support.progression.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { SaveSupportProgressionUseCase } from "../../../../../usecases/cours_usecase/save.support.progression.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /cours/{id}/supports/{supportId}/progression:
 *   post:
 *     summary: Sauvegarde la position de lecture d'un support (vidéo/audio)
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
 *         description: ID du cours
 *       - in: path
 *         name: supportId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du support
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               positionSecondes:
 *                 type: number
 *                 description: Position de lecture en secondes
 *               termine:
 *                 type: boolean
 *                 description: True si le visionnage est complet
 *     responses:
 *       200:
 *         description: Position sauvegardée
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Support non trouvé
 */
export class SaveSupportProgressionRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: SaveSupportProgressionUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: SaveSupportProgressionUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): SaveSupportProgressionRoute {
    return new SaveSupportProgressionRoute(
      "/cours/:id/supports/:supportId/progression",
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
        const { id, supportId } = req.params;
        const user = (req as any).user;

        if (!id || !supportId) {
          res.status(400).json({ success: false, error: "Le cours et le support sont requis" });
          return;
        }
        if (!user?.sub) {
          res.status(401).json({ success: false, error: "Non authentifié" });
          return;
        }

        const positionSecondes = Number(req.body?.positionSecondes);
        if (Number.isNaN(positionSecondes) || positionSecondes < 0) {
          res.status(400).json({ success: false, error: "La position de lecture est invalide" });
          return;
        }

        const result = await this.usecase.execute({
          coursId: id,
          supportId,
          userId: user.sub,
          positionSecondes,
          termine: Boolean(req.body?.termine),
        });

        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ success: false, error: error.message });
          return;
        }
        console.error("❌ [SaveSupportProgressionRoute] Erreur:", error.message);
        res.status(500).json({ success: false, error: "Erreur lors de la sauvegarde de la position" });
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
