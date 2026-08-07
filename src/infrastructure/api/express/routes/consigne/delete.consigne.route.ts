// src/infrastructure/api/express/routes/consigne/delete.consigne.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { DeleteConsigneUseCase } from "../../../../../usecases/consigne_usecase/delete.consigne.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /consignes/{id}:
 *   delete:
 *     summary: Supprimer une consigne (uniquement celle de l'utilisateur connecté)
 *     tags:
 *       - Consignes
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Consigne supprimée
 *       400:
 *         description: ID invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 *       404:
 *         description: Consigne non trouvée
 */
export class DeleteConsigneRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DeleteConsigneUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: DeleteConsigneUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): DeleteConsigneRoute {
    return new DeleteConsigneRoute("/consignes/:id", HttpMethod.DELETE, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "MENTOR", "FORMATEUR", "PEDAGOGIQUE"]),
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const user = (req as any).user;

        if (!id) {
          res.status(400).json({ error: "L'ID de la consigne est requis" });
          return;
        }

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ error: "L'ID de la consigne doit être un UUID valide" });
          return;
        }

        const result = await this.usecase.execute(id, user.sub);

        res.status(200).json({
          success: true,
          id: result.id,
          message: "Consigne supprimée avec succès",
        });
      } catch (error: any) {
        console.error("❌ [DeleteConsigneRoute] Erreur:", error.message);

        if (error.message?.includes("non trouvée")) {
          res.status(404).json({ error: error.message });
          return;
        }

        res.status(400).json({ error: error.message || "Erreur lors de la suppression de la consigne" });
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
