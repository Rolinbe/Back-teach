// src/infrastructure/api/express/routes/certificat/list.certificat.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListCertificatsUseCase } from "../../../../../usecases/certificat_usecase/list.certificat.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ListCertificatsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListCertificatsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListCertificatsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListCertificatsRoute {
    return new ListCertificatsRoute("/certificats", HttpMethod.GET, usecase, refreshTokenGateway);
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
        console.error("❌ [ListCertificatsRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération des certificats" });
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
