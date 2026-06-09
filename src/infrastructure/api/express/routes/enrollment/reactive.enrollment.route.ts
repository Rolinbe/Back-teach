// src/infrastructure/api/express/routes/enrollment/reactivate.enrollment.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ReactivateEnrollmentUseCase } from "../../../../../usecases/enrollment_usecase/reactivate.enrollment.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /admin/enrollments/{enrollmentId}/reactivate:
 *   post:
 *     summary: Réactiver une inscription suspendue (Admin)
 *     tags:
 *       - Enrollment - Admin
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: enrollmentId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Inscription réactivée
 */
export class ReactivateEnrollmentRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ReactivateEnrollmentUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ReactivateEnrollmentUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ReactivateEnrollmentRoute {
    return new ReactivateEnrollmentRoute(
      "/admin/enrollments/:enrollmentId/reactivate",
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

        if (!enrollmentId) {
          res.status(400).json({ success: false, error: "enrollmentId requis" });
          return;
        }

        const result = await this.usecase.execute({ enrollmentId, adminId });
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
      }
    };
  }

  public getPath(): string { return this.path; }
  public getMethod(): HttpMethod { return this.method; }
}