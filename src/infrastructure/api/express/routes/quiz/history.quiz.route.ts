// src/infrastructure/api/express/routes/quiz/history.quiz.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { HistoryQuizUseCase } from "../../../../../usecases/quiz_usecase/history.quiz.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class HistoryQuizRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: HistoryQuizUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: HistoryQuizUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): HistoryQuizRoute {
    return new HistoryQuizRoute("/quiz/:id/historique", HttpMethod.GET, usecase, refreshTokenGateway);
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
        const { id } = req.params;
        if (!id) {
          res.status(400).json({ error: "L'identifiant du quiz est requis" });
          return;
        }

        const result = await this.usecase.execute(id, user.sub);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [HistoryQuizRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération de l'historique" });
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
