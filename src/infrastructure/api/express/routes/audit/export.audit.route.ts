// src/infrastructure/api/express/routes/audit/export.audit.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListAuditLogsUseCase } from "../../../../../usecases/audit_usecase/list.audit.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ExportAuditRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListAuditLogsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListAuditLogsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ExportAuditRoute {
    return new ExportAuditRoute("/audit/export", HttpMethod.GET, usecase, refreshTokenGateway);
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
        const filters: any = {};
        if (req.query.userId) {
          filters.userId = String(req.query.userId);
        }
        if (req.query.action) {
          filters.action = String(req.query.action);
        }

        const result = await this.usecase.execute(1, 200, filters);

        const escapeCsv = (value: any): string => {
          const str = String(value ?? "");
          if (str.includes(",") || str.includes('"') || str.includes("\n")) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        };

        const rows = result.logs.map((l: any) =>
          [
            escapeCsv(l.createdAt.toISOString()),
            escapeCsv(l.action),
            escapeCsv(l.userId),
            escapeCsv(l.cible),
            escapeCsv(l.ip),
            escapeCsv(l.details ? JSON.stringify(l.details) : ""),
          ].join(",")
        );

        const csv = ["timestamp,action,user_id,cible,ip,details", ...rows].join("\n");

        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="audit_logs_${new Date().toISOString().slice(0, 10)}.csv"`
        );
        res.status(200).send(csv);
      } catch (error: any) {
        console.error("❌ [ExportAuditRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de l'export des logs" });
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
