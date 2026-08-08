// src/infrastructure/api/express/routes/certificat/generate.certificat.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { GenerateCertificatUseCase } from "../../../../../usecases/certificat_usecase/generate.certificat.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class GenerateCertificatRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: GenerateCertificatUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: GenerateCertificatUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): GenerateCertificatRoute {
    return new GenerateCertificatRoute("/certificats/generer", HttpMethod.POST, usecase, refreshTokenGateway);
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

        const { enrollmentId } = req.body ?? {};
        if (!enrollmentId) {
          res.status(400).json({ error: "L'enrollmentId est requis" });
          return;
        }

        const result = await this.usecase.execute(enrollmentId, user.sub);
        res.status(201).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [GenerateCertificatRoute] Erreur:", error.message);
        if (error.message?.includes("non trouvée")) {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message?.includes("pas encore terminée")) {
          res.status(400).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la génération du certificat" });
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
