// src/infrastructure/api/express/routes/rendu/corriger.rendu.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { CorrigerRenduUseCase } from "../../../../../usecases/rendu_usecase/corriger.rendu.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class CorrigerRenduRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CorrigerRenduUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CorrigerRenduUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CorrigerRenduRoute {
    return new CorrigerRenduRoute(
      "/rendus/:id/corriger",
      HttpMethod.PATCH,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["MENTOR", "FORMATEUR", "ADMIN", "PEDAGOGIQUE"]),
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

        const { id } = req.params as { id: string };
        const { note, feedback } = (req.body ?? {}) as {
          note?: number;
          feedback?: string;
        };

        if (typeof note !== "number" || Number.isNaN(note)) {
          res.status(400).json({ error: "Une note numérique est requise" });
          return;
        }

        const rendu = await this.usecase.execute({
          mentorId: user.sub,
          renduId: id,
          note: Math.min(20, Math.max(0, note)),
          feedback: String(feedback ?? "").trim(),
        });

        res.status(200).json({ success: true, data: rendu });
      } catch (error: any) {
        console.error("❌ [CorrigerRenduRoute] Erreur:", error?.message);
        const status = /non trouvé/.test(error?.message ?? "") ? 404 : 400;
        res.status(status).json({ error: error?.message || "Erreur lors de la correction du rendu" });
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
