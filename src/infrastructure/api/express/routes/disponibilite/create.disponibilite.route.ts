// src/infrastructure/api/express/routes/disponibilite/create.disponibilite.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { CreateDisponibiliteUseCase } from "../../../../../usecases/disponibilite_usecase/create.disponibilite.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class CreateDisponibiliteRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateDisponibiliteUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CreateDisponibiliteUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CreateDisponibiliteRoute {
    return new CreateDisponibiliteRoute(
      "/disponibilites",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "MENTOR", "FORMATEUR"]),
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

        const { date, heureDebut, heureFin } = req.body ?? {};
        const result = await this.usecase.execute(user.sub, { date, heureDebut, heureFin });
        res.status(201).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [CreateDisponibiliteRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de l'ajout de la disponibilité" });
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
