// src/infrastructure/api/express/routes/admin/update.user.role.route.ts
import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { UpdateUserRoleUseCase } from "../../../../../usecases/user_usecase/admin/update.user.role.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";
import type { Role } from "../../../../../shared/constant.js";

const VALID_ROLES: Role[] = ["ADMIN", "PEDAGOGIQUE", "FORMATEUR", "MENTOR", "ABONNE"];

export class UpdateUserRoleRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdateUserRoleUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: UpdateUserRoleUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): UpdateUserRoleRoute {
    return new UpdateUserRoleRoute(
      "/admin/users/:userId/role",
      HttpMethod.PATCH,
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
        const { role, raison } = (req.body ?? {}) as { role?: Role; raison?: string };
        const ip = req.ip ?? req.socket.remoteAddress ?? null;

        if (!adminId) {
          res.status(401).json({ success: false, error: "Non authentifié" });
          return;
        }
        if (!userId) {
          res.status(400).json({ success: false, error: "ID utilisateur requis" });
          return;
        }
        if (!role || !VALID_ROLES.includes(role)) {
          res.status(400).json({
            success: false,
            error: `Rôle invalide. Valeurs acceptées: ${VALID_ROLES.join(", ")}`
          });
          return;
        }

        const user = await this.usecase.execute({
          userId,
          role,
          adminId,
          ...(raison !== undefined ? { raison } : {})
        });

        void this.auditService?.log({
          userId: adminId,
          action: "USER_ROLE_CHANGE",
          cible: "user:" + userId,
          ip,
          details: { role, raison: raison ?? null }
        });

        res.status(200).json({
          success: true,
          message: "Rôle mis à jour",
          data: { userId, role: user.role }
        });
      } catch (error: any) {
        console.error("❌ [UpdateUserRoleRoute] Erreur:", error?.message);
        const status = error?.message === "Utilisateur non trouvé" ? 404 : 400;
        res.status(status).json({ success: false, error: error?.message || "Erreur lors du changement de rôle" });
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
