// src/infrastructure/api/express/routes/notification/mark.notification.read.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { MarkNotificationReadUseCase } from "../../../../../usecases/notification_usecase/mark.notification.read.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /notifications/{id}/read:
 *   patch:
 *     summary: Marquer une notification comme lue
 *     tags:
 *       - Notifications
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
 *         description: Notification marquée comme lue
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Notification non trouvée
 */
export class MarkNotificationReadRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: MarkNotificationReadUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: MarkNotificationReadUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): MarkNotificationReadRoute {
    return new MarkNotificationReadRoute(
      "/notifications/:id/read",
      HttpMethod.PATCH,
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
          res.status(400).json({ error: "L'ID de la notification est requis" });
          return;
        }

        const result = await this.usecase.execute(id, user.sub);

        res.status(200).json({ success: result.success });
      } catch (error: any) {
        console.error("❌ [MarkNotificationReadRoute] Erreur:", error.message);

        if (error.message?.includes("non trouvée")) {
          res.status(404).json({ error: error.message });
          return;
        }

        res.status(400).json({ error: error.message || "Erreur lors de la mise à jour de la notification" });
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
