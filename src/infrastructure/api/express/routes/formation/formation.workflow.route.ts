// src/infrastructure/api/express/routes/formation/formation.workflow.route.ts
import type { Request, Response, RequestHandler } from "express";
import type { Route, HttpMethod } from "../route.js";
import { HttpMethod as HttpMethods } from "../route.js";

import { FormationWorkflowUseCase } from "../../../../../usecases/formation_usecase/formation.workflow.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export type FormationWorkflowAction =
  | "publish"
  | "rectification"
  | "reject"
  | "maintenance"
  | "archive"
  | "restore";

const ACTION_MESSAGES: Record<FormationWorkflowAction, string> = {
  publish: "Formation publiée avec succès",
  rectification: "Rectification demandée avec succès",
  reject: "Formation rejetée",
  maintenance: "Formation mise en maintenance",
  archive: "Formation archivée",
  restore: "Formation restaurée",
};

export class FormationWorkflowRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly action: FormationWorkflowAction,
    private readonly usecase: FormationWorkflowUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    action: FormationWorkflowAction,
    usecase: FormationWorkflowUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    method: HttpMethod = HttpMethods.POST
  ): FormationWorkflowRoute {
    return new FormationWorkflowRoute(
      `/formations/:id/${action}`,
      method,
      action,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const formationId = req.params.id;
        if (!formationId) {
          res.status(400).json({ success: false, message: "formationId manquant" });
          return;
        }

        const raison = (req.body as { raison?: string } | undefined)?.raison;
        const user = (req as any).user;

        let result;
        switch (this.action) {
          case "publish":
            result = await this.usecase.publish(formationId, user?.sub);
            break;
          case "rectification":
            result = await this.usecase.requestRectification(formationId, raison);
            break;
          case "reject":
            result = await this.usecase.reject(formationId, raison);
            break;
          case "maintenance":
            result = await this.usecase.setMaintenance(formationId);
            break;
          case "archive":
            result = await this.usecase.archive(formationId, raison);
            break;
          case "restore":
            result = await this.usecase.restore(formationId);
            break;
        }

        res.status(200).json({
          success: true,
          message: ACTION_MESSAGES[this.action],
          data: result.toPublic ? result.toPublic() : result
        });
      } catch (error: any) {
        console.error("FormationWorkflowRoute error:", error?.message);

        if (error?.message?.includes("introuvable")) {
          res.status(404).json({ success: false, message: error.message });
          return;
        }

        res.status(400).json({
          success: false,
          message: error?.message || "Erreur lors de l'action sur la formation"
        });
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
