// src/infrastructure/api/express/routes/notification/list.notification.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { ListNotificationUseCase } from "../../../../../usecases/notification_usecase/list.notification.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: Lister les notifications de l'utilisateur connecté
 *     tags:
 *       - Notifications
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Liste des notifications
 *       401:
 *         description: Non authentifié
 */
export class ListNotificationRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListNotificationUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListNotificationUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListNotificationRoute {
    return new ListNotificationRoute("/notifications", HttpMethod.GET, usecase, refreshTokenGateway);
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

        const result = await this.usecase.execute(user.sub);

        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ListNotificationRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération des notifications" });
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
