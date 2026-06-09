// src/infrastructure/api/express/routes/enrollment/formation.stats.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CountFormationEnrollmentsUseCase } from "../../../../../usecases/enrollment_usecase/count.enrollment.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /admin/formations/{formationId}/stats:
 *   get:
 *     summary: Statistiques d'inscriptions d'une formation (Admin)
 *     tags:
 *       - Enrollment - Admin
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: formationId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Statistiques
 */
export class CountFormationEnrollmentsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CountFormationEnrollmentsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CountFormationEnrollmentsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CountFormationEnrollmentsRoute {
    return new CountFormationEnrollmentsRoute(
      "/admin/formations/:formationId/stats",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway), rbacMiddleware(["ADMIN", "PEDAGOGIQUE"])];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { formationId } = req.params;

        if (!formationId) {
          res.status(400).json({ success: false, error: "formationId requis" });
          return;
        }

        const result = await this.usecase.execute(formationId);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    };
  }

  public getPath(): string { return this.path; }
  public getMethod(): HttpMethod { return this.method; }
}