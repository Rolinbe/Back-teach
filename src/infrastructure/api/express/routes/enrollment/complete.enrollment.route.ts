// src/infrastructure/api/express/routes/enrollment/complete.enrollment.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CompleteEnrollmentUseCase } from "../../../../../usecases/enrollment_usecase/complete.enrollment.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /enrollments/{enrollmentId}/complete:
 *   post:
 *     summary: Marquer une formation comme terminée
 *     tags:
 *       - Enrollment
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: enrollmentId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Formation terminée
 */
export class CompleteEnrollmentRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CompleteEnrollmentUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CompleteEnrollmentUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CompleteEnrollmentRoute {
    return new CompleteEnrollmentRoute(
      "/enrollments/:enrollmentId/complete",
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
        const { enrollmentId } = req.params;
        const userId = (req as any).user?.sub;

        if (!enrollmentId) {
          res.status(400).json({ success: false, error: "enrollmentId requis" });
          return;
        }

        const result = await this.usecase.execute({ enrollmentId, userId });
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
      }
    };
  }

  public getPath(): string { return this.path; }
  public getMethod(): HttpMethod { return this.method; }
}