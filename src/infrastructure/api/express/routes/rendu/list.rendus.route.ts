// src/infrastructure/api/express/routes/rendu/list.rendus.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { ListRendusUseCase } from "../../../../../usecases/rendu_usecase/list.rendus.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ListRendusRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListRendusUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListRendusUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListRendusRoute {
    return new ListRendusRoute("/rendus", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const user = (req as any).user;
        if (!user?.sub || !user?.role) {
          res.status(401).json({ error: "Non authentifié" });
          return;
        }

        const rendus = await this.usecase.execute(user.sub, user.role);
        res.status(200).json({ success: true, data: rendus });
      } catch (error: any) {
        console.error("❌ [ListRendusRoute] Erreur:", error?.message);
        res.status(500).json({ error: error?.message || "Erreur lors de la récupération des rendus" });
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
