// src/infrastructure/api/express/routes/admin/assign.mentor.route.ts

import type { PrismaClient } from "@prisma/client";
import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { AssignMentorUseCase } from "../../../../../usecases/user_usecase/admin/assign.mentor.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

export class AssignMentorRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: AssignMentorUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: AssignMentorUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): AssignMentorRoute {
    return new AssignMentorRoute("/admin/users/:userId/mentor", HttpMethod.PATCH, usecase, refreshTokenGateway, auditService);
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN"]),
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const adminId = (req as any).user?.sub;
        const { userId } = req.params;
        const { mentorId } = (req.body ?? {}) as { mentorId?: string | null };
        const ip = req.ip ?? req.socket.remoteAddress ?? null;

        if (!adminId) {
          res.status(401).json({ success: false, error: "Non authentifié" });
          return;
        }
        if (!userId) {
          res.status(400).json({ success: false, error: "ID utilisateur requis" });
          return;
        }

        const assigned = await this.usecase.execute(userId, mentorId ?? null);

        void this.auditService?.log({
          userId: adminId,
          action: "USER_MENTOR_ASSIGN",
          cible: "user:" + userId,
          ip,
          details: { mentorId: assigned.mentorId },
        });

        res.status(200).json({
          success: true,
          message: assigned.mentorId ? "Mentor assigné" : "Assignation retirée",
          data: assigned,
        });
      } catch (error: any) {
        console.error("❌ [AssignMentorRoute] Erreur:", error?.message);
        const status = /non trouvé/.test(error?.message ?? "") ? 404 : 400;
        res.status(status).json({ success: false, error: error?.message || "Erreur lors de l'assignation" });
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
