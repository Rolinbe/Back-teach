// src/infrastructure/api/express/routes/disponibilite/list.disponibilite.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { ListDisponibiliteUseCase } from "../../../../../usecases/disponibilite_usecase/list.disponibilite.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ListDisponibiliteRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListDisponibiliteUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListDisponibiliteUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListDisponibiliteRoute {
    return new ListDisponibiliteRoute(
      "/disponibilites",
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
          res.status(401).json({ error: "Non authentifié" });
          return;
        }

        const mentorId = typeof req.query.mentorId === "string" ? req.query.mentorId : undefined;
        const result = await this.usecase.execute(user.sub, mentorId);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ListDisponibiliteRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération des disponibilités" });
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
