// src/infrastructure/api/express/routes/certificat/verify.certificat.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { VerifyCertificatUseCase } from "../../../../../usecases/certificat_usecase/verify.certificat.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class VerifyCertificatRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: VerifyCertificatUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: VerifyCertificatUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): VerifyCertificatRoute {
    return new VerifyCertificatRoute("/certificats/verifier", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { code } = req.query;
        if (!code) {
          res.status(400).json({ error: "Le paramètre code est requis" });
          return;
        }

        const result = await this.usecase.execute(String(code));
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [VerifyCertificatRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la vérification du certificat" });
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
