// src/infrastructure/api/express/routes/admin/reset.user.password.route.ts
import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ResetUserPasswordUseCase } from "../../../../../usecases/user_usecase/admin/reset.user.password.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

export class ResetUserPasswordRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ResetUserPasswordUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: ResetUserPasswordUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): ResetUserPasswordRoute {
    return new ResetUserPasswordRoute(
      "/admin/users/:userId/reset-password",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway,
      auditService
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const adminId = (req as any).user?.sub;
        const { userId } = req.params;
        const ip = req.ip ?? req.socket.remoteAddress ?? null;

        if (!adminId) {
          res.status(401).json({ success: false, error: "Non authentifié" });
          return;
        }
        if (!userId) {
          res.status(400).json({ success: false, error: "ID utilisateur requis" });
          return;
        }

        const result = await this.usecase.execute({ userId, adminId });

        void this.auditService?.log({
          userId: adminId,
          action: "USER_PASSWORD_RESET",
          cible: "user:" + userId,
          ip,
          details: { via: "admin" }
        });

        res.status(200).json({
          success: true,
          message: "Mot de passe réinitialisé",
          data: {
            userId,
            temporaryPassword: result.temporaryPassword
          }
        });
      } catch (error: any) {
        console.error("❌ [ResetUserPasswordRoute] Erreur:", error?.message);
        const status = error?.message === "Utilisateur non trouvé" ? 404 : 400;
        res.status(status).json({ success: false, error: error?.message || "Erreur lors de la réinitialisation" });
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
