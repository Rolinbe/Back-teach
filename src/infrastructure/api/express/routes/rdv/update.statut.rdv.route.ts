// src/infrastructure/api/express/routes/rdv/update.statut.rdv.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { UpdateRdvStatutUseCase } from "../../../../../usecases/rdv_usecase/update.statut.rdv.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class UpdateRdvStatutRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdateRdvStatutUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: UpdateRdvStatutUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): UpdateRdvStatutRoute {
    return new UpdateRdvStatutRoute("/rdv/:id", HttpMethod.PATCH, usecase, refreshTokenGateway);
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

        const { id } = req.params;
        const { statut } = req.body ?? {};
        if (!id) {
          res.status(400).json({ error: "L'identifiant du rendez-vous est requis" });
          return;
        }
        if (!statut) {
          res.status(400).json({ error: "Le statut est requis" });
          return;
        }

        const result = await this.usecase.execute(id, String(statut).toUpperCase(), user.sub);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [UpdateRdvStatutRoute] Erreur:", error.message);
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message?.includes("non autorisé")) {
          res.status(403).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la mise à jour du rendez-vous" });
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
