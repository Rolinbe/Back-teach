// src/infrastructure/api/express/routes/disponibilite/reserver.disponibilite.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { ReserverDisponibiliteUseCase } from "../../../../../usecases/disponibilite_usecase/reserver.disponibilite.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ReserverDisponibiliteRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ReserverDisponibiliteUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ReserverDisponibiliteUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ReserverDisponibiliteRoute {
    return new ReserverDisponibiliteRoute(
      "/disponibilites/:id/reserver",
      HttpMethod.POST,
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

        const { id } = req.params as { id: string };
        const { motif, formationId } = (req.body ?? {}) as {
          motif?: string | null;
          formationId?: string | null;
        };

        const rdv = await this.usecase.execute({
          abonneId: user.sub,
          disponibiliteId: id,
          motif: motif ?? null,
          formationId: formationId ?? null,
        });

        res.status(201).json({ success: true, data: rdv });
      } catch (error: any) {
        console.error("❌ [ReserverDisponibiliteRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la réservation du créneau" });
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
