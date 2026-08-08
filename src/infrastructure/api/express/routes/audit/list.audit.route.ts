// src/infrastructure/api/express/routes/audit/list.audit.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListAuditLogsUseCase } from "../../../../../usecases/audit_usecase/list.audit.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ListAuditRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListAuditLogsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListAuditLogsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListAuditRoute {
    return new ListAuditRoute("/audit", HttpMethod.GET, usecase, refreshTokenGateway);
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
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;

        const filters: any = {};
        if (req.query.userId) {
          filters.userId = String(req.query.userId);
        }
        if (req.query.action) {
          filters.action = String(req.query.action);
        }
        if (req.query.from) {
          const from = new Date(String(req.query.from));
          if (!isNaN(from.getTime())) {
            filters.from = from;
          }
        }
        if (req.query.to) {
          const to = new Date(String(req.query.to));
          if (!isNaN(to.getTime())) {
            filters.to = to;
          }
        }

        const result = await this.usecase.execute(page, limit, filters);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ListAuditRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération des logs" });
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
