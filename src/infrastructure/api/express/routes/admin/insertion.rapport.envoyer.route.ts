// src/infrastructure/api/express/routes/admin/insertion.rapport.envoyer.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { InsertionRapportUseCase } from "../../../../../usecases/stats_usecase/insertion.rapport.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

export class InsertionRapportEnvoyerRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: InsertionRapportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly auditService?: AuditService
  ) {}

  public static create(
    usecase: InsertionRapportUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    auditService?: AuditService
  ): InsertionRapportEnvoyerRoute {
    return new InsertionRapportEnvoyerRoute(
      "/admin/analytics/insertion/envoyer",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway,
      auditService
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE"]),
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const user = (req as any).user;
        if (!user?.sub) {
          res.status(401).json({ success: false, error: "Non authentifié" });
          return;
        }

        const periode = typeof req.body?.periode === "string" ? req.body.periode : undefined;
        const rapport = await this.usecase.execute(periode);

        await this.auditService?.log({
          userId: user.sub,
          action: "RAPPORT_INSERTION_ENVOYE_PO",
          cible: "rapport-insertion",
          ip: req.ip ?? null,
          details: {
            periode: rapport.periode,
            dateDebut: rapport.dateDebut,
            dateFin: rapport.dateFin,
            nbInscrits: rapport.nbInscrits,
            tauxInsertion: rapport.tauxInsertion,
          },
        });

        res.status(200).json({
          success: true,
          message: "Rapport d'insertion envoyé au Product Owner.",
        });
      } catch (error: any) {
        console.error("❌ [InsertionRapportEnvoyerRoute] Erreur:", error.message);
        res.status(500).json({ success: false, error: error.message || "Erreur lors de l'envoi du rapport d'insertion" });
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
