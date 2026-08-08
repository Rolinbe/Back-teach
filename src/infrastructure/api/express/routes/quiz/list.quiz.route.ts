// src/infrastructure/api/express/routes/quiz/list.quiz.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListQuizByModuleUseCase } from "../../../../../usecases/quiz_usecase/list.quiz.module.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ListQuizRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListQuizByModuleUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListQuizByModuleUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListQuizRoute {
    return new ListQuizRoute("/quiz", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { moduleId } = req.query;
        if (!moduleId) {
          res.status(400).json({ error: "Le paramètre moduleId est requis" });
          return;
        }

        const result = await this.usecase.execute(String(moduleId));
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ListQuizRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération des quiz" });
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
