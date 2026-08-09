// src/infrastructure/api/express/routes/disponibilite/delete.disponibilite.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { DeleteDisponibiliteUseCase } from "../../../../../usecases/disponibilite_usecase/delete.disponibilite.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class DeleteDisponibiliteRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DeleteDisponibiliteUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: DeleteDisponibiliteUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): DeleteDisponibiliteRoute {
    return new DeleteDisponibiliteRoute(
      "/disponibilites/:id",
      HttpMethod.DELETE,
      usecase,
      refreshTokenGateway
    );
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

        const id = req.params.id;
        if (!id) {
          res.status(400).json({ error: "L'ID de la disponibilité est requis" });
          return;
        }

        await this.usecase.execute(user.sub, id);
        res.status(200).json({ success: true });
      } catch (error: any) {
        const notFound = error?.message?.includes("non trouvée");
        res.status(notFound ? 404 : 400).json({
          error: error.message || "Erreur lors de la suppression de la disponibilité",
        });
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
