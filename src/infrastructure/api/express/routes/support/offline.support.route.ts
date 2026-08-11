// src/infrastructure/api/express/routes/support/offline.support.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DetailSupportUseCase } from "../../../../../usecases/support_usecase/list.detail.support.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class SupportOfflineRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: DetailSupportUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): SupportOfflineRoute {
    return new SupportOfflineRoute("/supports/:id/offline", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const user = req.user as any;

        if (!id) {
          res.status(400).json({ error: "L'ID du support est requis" });
          return;
        }
        if (!user?.sub) {
          res.status(401).json({ error: "Authentification requise" });
          return;
        }

        const userAccessLevel = "VIP";

        const isStaff =
          user.role === "ADMIN" ||
          user.role === "FORMATEUR" ||
          user.role === "MENTOR" ||
          user.role === "PEDAGOGIQUE";

        if (!isStaff) {
          const accessCheck = await this.usecase.canAccess(id, userAccessLevel);
          if (!accessCheck.accessible) {
            res.status(403).json({ error: accessCheck.reason || "Accès non autorisé" });
            return;
          }
        }

        const support = await this.usecase.execute(id, {
          includeCours: false,
          userId: user.sub,
          userAccessLevel,
        });

        if (!support.isOfflineAllowed) {
          res.status(403).json({
            error: "Ce support n'est pas disponible en mode hors-ligne",
          });
          return;
        }

        res.status(200).json({
          success: true,
          offline: {
            id: support.id,
            titre: support.titre,
            type: support.type,
            urlFichier: support.urlFichier,
            mimeType: support.mimeType,
            tailleMo: support.tailleMo,
            dureeSecondes: support.dureeSecondes,
            isOfflineAllowed: true,
          },
        });
      } catch (error: any) {
        console.error("❌ [SupportOfflineRoute] Erreur:", error?.message);
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la préparation hors-ligne" });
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
