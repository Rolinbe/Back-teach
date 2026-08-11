// src/infrastructure/api/express/routes/rendu/soumettre.rendu.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { SoumettreRenduUseCase } from "../../../../../usecases/rendu_usecase/soumettre.rendu.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class SoumettreRenduRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: SoumettreRenduUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: SoumettreRenduUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): SoumettreRenduRoute {
    return new SoumettreRenduRoute("/rendus", HttpMethod.POST, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ABONNE"]),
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

        const { titre, description, lien, consigneId, formationId } = (req.body ?? {}) as {
          titre?: string;
          description?: string | null;
          lien?: string | null;
          consigneId?: string | null;
          formationId?: string | null;
        };

        if (!titre || !String(titre).trim()) {
          res.status(400).json({ error: "Le titre du rendu est requis" });
          return;
        }
        if (!lien?.trim() && !description?.trim()) {
          res.status(400).json({ error: "Fournis un lien ou une description de ton travail" });
          return;
        }

        const rendu = await this.usecase.execute({
          apprenantId: user.sub,
          titre: String(titre).trim(),
          description: description ?? null,
          lien: lien ?? null,
          consigneId: consigneId ?? null,
          formationId: formationId ?? null,
        });

        res.status(201).json({ success: true, data: rendu });
      } catch (error: any) {
        console.error("❌ [SoumettreRenduRoute] Erreur:", error?.message);
        res.status(400).json({ error: error?.message || "Erreur lors de la soumission du rendu" });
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
