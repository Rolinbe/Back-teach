// src/infrastructure/api/express/routes/quiz/create.quiz.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CreateQuizUseCase } from "../../../../../usecases/quiz_usecase/create.quiz.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class CreateQuizRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateQuizUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CreateQuizUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CreateQuizRoute {
    return new CreateQuizRoute("/quiz", HttpMethod.POST, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "FORMATEUR", "PEDAGOGIQUE"]),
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

        const body = req.body ?? {};
        if (!body.moduleId) {
          res.status(400).json({ error: "Le module est requis" });
          return;
        }
        if (!body.titre || String(body.titre).trim().length < 3) {
          res.status(400).json({ error: "Le titre du quiz doit contenir au moins 3 caractères" });
          return;
        }
        if (!Array.isArray(body.questions) || body.questions.length === 0) {
          res.status(400).json({ error: "Le quiz doit contenir au moins une question" });
          return;
        }

        const result = await this.usecase.execute({
          moduleId: body.moduleId,
          titre: String(body.titre).trim(),
          titreMg: body.titreMg ? String(body.titreMg).trim() : null,
          type: body.type,
          dureeMinute: body.dureeMinute,
          seuilReussite: body.seuilReussite,
          questions: body.questions,
        });

        res.status(201).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [CreateQuizRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la création du quiz" });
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
