// src/infrastructure/api/express/routes/notification/count.unread.notification.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { CountUnreadNotificationUseCase } from "../../../../../usecases/notification_usecase/count.unread.notification.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /notifications/unread-count:
 *   get:
 *     summary: Nombre de notifications non lues de l'utilisateur connecté
 *     tags:
 *       - Notifications
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Nombre de notifications non lues
 *       401:
 *         description: Non authentifié
 */
export class CountUnreadNotificationRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CountUnreadNotificationUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CountUnreadNotificationUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CountUnreadNotificationRoute {
    return new CountUnreadNotificationRoute(
      "/notifications/unread-count",
      HttpMethod.GET,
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
        const user = (req as any).user;
        if (!user?.sub) {
          res.status(401).json({ success: false, error: "Non authentifié" });
          return;
        }

        const result = await this.usecase.execute(user.sub);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [CountUnreadNotificationRoute] Erreur:", error.message);
        res.status(500).json({ success: false, error: "Erreur lors du comptage des notifications" });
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
