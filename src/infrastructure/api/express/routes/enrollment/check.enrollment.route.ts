// src/infrastructure/api/express/routes/enrollment/check.enrollment.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CheckEnrollmentUseCase } from "../../../../../usecases/enrollment_usecase/check.enrollment.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /enrollments/check:
 *   get:
 *     summary: Vérifier si l'utilisateur est inscrit à une formation
 *     tags:
 *       - Enrollment
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: formationId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Statut de l'inscription
 */
export class CheckEnrollmentRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CheckEnrollmentUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CheckEnrollmentUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CheckEnrollmentRoute {
    return new CheckEnrollmentRoute(
      "/enrollments/check",
      HttpMethod.GET,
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
        const userId = (req as any).user?.sub;
        const { formationId } = req.query;

        if (!userId) {
          res.status(401).json({ success: false, error: "Non authentifié" });
          return;
        }

        if (!formationId || typeof formationId !== "string") {
          res.status(400).json({ success: false, error: "formationId requis" });
          return;
        }

        const result = await this.usecase.execute(userId, formationId);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    };
  }

  public getPath(): string { return this.path; }
  public getMethod(): HttpMethod { return this.method; }
}