// src/infrastructure/api/express/routes/annonce/list.annonce.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { ListAnnonceUseCase } from "../../../../../usecases/annonce_usecase/list.annonce.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ListAnnonceRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListAnnonceUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListAnnonceUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListAnnonceRoute {
    return new ListAnnonceRoute("/annonces", HttpMethod.GET, usecase, refreshTokenGateway);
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

        const role = (user as any).role ?? "";
        const result = await this.usecase.execute(user.sub, role);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ListAnnonceRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération des annonces" });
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
