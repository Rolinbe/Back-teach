// src/infrastructure/api/express/routes/rdv/generer.visio.rdv.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { GenererLienVisioUseCase } from "../../../../../usecases/rdv_usecase/generer.visio.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class GenererLienVisioRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: GenererLienVisioUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: GenererLienVisioUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): GenererLienVisioRoute {
    return new GenererLienVisioRoute(
      "/rdv/:id/visio",
      HttpMethod.PATCH,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["MENTOR", "FORMATEUR", "ADMIN"])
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

        const { id } = req.params;
        if (!id) {
          res.status(400).json({ error: "L'identifiant du rendez-vous est requis" });
          return;
        }

        const result = await this.usecase.execute(id, user.sub, user.role);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [GenererLienVisioRoute] Erreur:", error.message);
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message?.includes("Seul le mentor")) {
          res.status(403).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la génération du lien" });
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
