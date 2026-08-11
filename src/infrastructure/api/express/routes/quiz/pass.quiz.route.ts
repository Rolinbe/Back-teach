// src/infrastructure/api/express/routes/quiz/pass.quiz.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { PassQuizUseCase } from "../../../../../usecases/quiz_usecase/pass.quiz.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

export class PassQuizRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: PassQuizUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: PassQuizUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): PassQuizRoute {
    return new PassQuizRoute("/quiz/:id/passer", HttpMethod.POST, usecase, refreshTokenGateway, auditService);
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
        const body = req.body ?? {};

        if (!id) {
          res.status(400).json({ error: "L'identifiant du quiz est requis" });
          return;
        }
        if (!body.reponses || typeof body.reponses !== "object") {
          res.status(400).json({ error: "Les réponses sont requises" });
          return;
        }

        const result = await this.usecase.execute({
          userId: user.sub,
          quizId: id,
          reponses: body.reponses,
          dureeSecondes: Number(body.dureeSecondes) || 0,
          role: user.role,
        });

        res.status(200).json({ success: true, data: result });

        void this.auditService?.log({
          userId: user.sub,
          action: "QUIZ_PASS",
          cible: `quiz:${id}`,
          ip: req.ip || req.socket.remoteAddress || null,
          details: {
            score: result.score,
            pourcentage: result.pourcentage,
            reussi: result.reussi,
          },
        });
      } catch (error: any) {
        console.error("❌ [PassQuizRoute] Erreur:", error.message);
        if (error.message?.includes("non trouvé") || error.message?.includes("n'est pas actif")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la soumission du quiz" });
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
