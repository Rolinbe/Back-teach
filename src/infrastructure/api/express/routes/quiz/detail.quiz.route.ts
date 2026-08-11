// src/infrastructure/api/express/routes/quiz/detail.quiz.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DetailQuizUseCase } from "../../../../../usecases/quiz_usecase/detail.quiz.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

const STAFF_ROLES = ["ADMIN", "MENTOR", "FORMATEUR", "PEDAGOGIQUE"];

export class DetailQuizRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailQuizUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: DetailQuizUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): DetailQuizRoute {
    return new DetailQuizRoute("/quiz/:id", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        if (!id) {
          res.status(400).json({ error: "L'identifiant du quiz est requis" });
          return;
        }

        const user = (req as any).user;
        const includeCorrection = STAFF_ROLES.includes(user?.role);
        const result = await this.usecase.execute(id, includeCorrection);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [DetailQuizRoute] Erreur:", error.message);
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la récupération du quiz" });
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
