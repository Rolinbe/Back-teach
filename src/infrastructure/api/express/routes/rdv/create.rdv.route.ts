// src/infrastructure/api/express/routes/rdv/create.rdv.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CreateRdvUseCase } from "../../../../../usecases/rdv_usecase/create.rdv.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class CreateRdvRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateRdvUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CreateRdvUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CreateRdvRoute {
    return new CreateRdvRoute("/rdv", HttpMethod.POST, usecase, refreshTokenGateway);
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

        const body = req.body ?? {};
        const isMentor = ["MENTOR", "ADMIN", "FORMATEUR", "PEDAGOGIQUE"].includes(user.role);

        if (!body.dateRdv) {
          res.status(400).json({ error: "La date du rendez-vous est requise" });
          return;
        }

        const result = await this.usecase.execute({
          mentorId: body.mentorId ?? (isMentor ? user.sub : undefined),
          abonneId: body.abonneId ?? (isMentor ? undefined : user.sub),
          formationId: body.formationId ?? null,
          dateRdv: body.dateRdv,
          dureeMinute: body.dureeMinute,
          type: body.type,
          motif: body.motif ?? null,
        });

        res.status(201).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [CreateRdvRoute] Erreur:", error.message);
        if (error.message?.includes("n'existe pas")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la création du rendez-vous" });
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
