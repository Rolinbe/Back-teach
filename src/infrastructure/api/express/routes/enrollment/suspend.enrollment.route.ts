// src/infrastructure/api/express/routes/enrollment/suspend.enrollment.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { SuspendEnrollmentUseCase } from "../../../../../usecases/enrollment_usecase/suspend.enrollment.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /admin/enrollments/{enrollmentId}/suspend:
 *   post:
 *     summary: Suspendre une inscription (Admin)
 *     tags:
 *       - Enrollment - Admin
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: enrollmentId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               reason: { type: string }
 *     responses:
 *       200:
 *         description: Inscription suspendue
 */
export class SuspendEnrollmentRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: SuspendEnrollmentUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: SuspendEnrollmentUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): SuspendEnrollmentRoute {
    return new SuspendEnrollmentRoute(
      "/admin/enrollments/:enrollmentId/suspend",
      HttpMethod.POST,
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
        const { enrollmentId } = req.params;
        const adminId = (req as any).user?.sub;
        const { reason } = req.body;

        if (!enrollmentId) {
          res.status(400).json({ success: false, error: "enrollmentId requis" });
          return;
        }

        if (!reason) {
          res.status(400).json({ success: false, error: "reason requis" });
          return;
        }

        const result = await this.usecase.execute({ enrollmentId, adminId, reason });
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
      }
    };
  }

  public getPath(): string { return this.path; }
  public getMethod(): HttpMethod { return this.method; }
}