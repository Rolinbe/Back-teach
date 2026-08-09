// src/infrastructure/api/express/routes/annonce/create.annonce.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { CreateAnnonceUseCase } from "../../../../../usecases/annonce_usecase/create.annonce.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class CreateAnnonceRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateAnnonceUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CreateAnnonceUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CreateAnnonceRoute {
    return new CreateAnnonceRoute("/annonces", HttpMethod.POST, usecase, refreshTokenGateway);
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

        const { titre, contenu, type, formationId, lien } = req.body ?? {};
        const result = await this.usecase.execute(user.sub, {
          titre,
          contenu,
          type,
          formationId,
          lien,
        });
        res.status(201).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [CreateAnnonceRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la publication de l'annonce" });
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
