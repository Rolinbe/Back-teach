// src/interfaces/http/routes/support/delete.support.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DeleteSupportUseCase } from "../../../../../usecases/support_usecase/delete.support.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /supports/{id}:
 *   delete:
 *     summary: Supprime un support par son ID
 *     tags:
 *       - Supports
 *
 *     security:
 *       - cookieAuth: []
 *
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID unique du support à supprimer
 *         example: "770e8400-e29b-41d4-a716-446655440002"
 *
 *       - in: query
 *         name: force
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Suppression forcée (admin uniquement)
 *
 *     responses:
 *       200:
 *         description: Support supprimé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 message:
 *                   type: string
 *                   example: "Support 'Vidéo d'introduction' supprimé avec succès"
 *
 *       400:
 *         description: ID du support invalide ou manquant
 *
 *       401:
 *         description: Non authentifié
 *
 *       403:
 *         description: |
 *           Accès non autorisé :
 *           - Rôle ADMIN/PEDAGOGIQUE/FORMATEUR requis
 *           - Un support publié ne peut pas être supprimé (utiliser force=true pour admin)
 *
 *       404:
 *         description: Support non trouvé
 *
 *       500:
 *         description: Erreur serveur
 *
 * /supports/cours/{coursId}:
 *   delete:
 *     summary: Supprime tous les supports d'un cours
 *     tags:
 *       - Supports
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: coursId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID du cours
 *     responses:
 *       200:
 *         description: Supports supprimés avec succès
 *       400:
 *         description: ID du cours invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 *       500:
 *         description: Erreur serveur
 */
export class DeleteSupportRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DeleteSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DeleteSupportUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DeleteSupportRoute("/supports/:id", HttpMethod.DELETE, usecase, refreshTokenGateway );
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway), rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR","MENTOR"])];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const forceDelete = req.query.force === "true";
        const user = req.user as any;

        // ─────────────────────────────────────────
        // VALIDATION DE L'ID
        // ─────────────────────────────────────────
        if (!id) {
          res.status(400).json({ error: "L'ID du support est requis" });
          return;
        }

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ error: "L'ID du support doit être un UUID valide" });
          return;
        }

        // ─────────────────────────────────────────
        // VÉRIFICATION DES DROITS ADMIN POUR FORCE DELETE
        // ─────────────────────────────────────────
        if (forceDelete) {
          const isAdmin = user?.role === "ADMIN";
          if (!isAdmin) {
            res.status(403).json({
              error: "La suppression forcée est réservée aux administrateurs",
            });
            return;
          }
        }

        // ─────────────────────────────────────────
        // EXÉCUTION DE L'USECASE
        // ─────────────────────────────────────────
        let result;
        if (forceDelete) {
          result = await this.usecase.forceDelete(id);
        } else {
          result = await this.usecase.execute(id);
        }

        res.status(200).json({
          success: true,
          id: result.id,
          message: result.message,
        });
      } catch (error: any) {
        console.error("DeleteSupportRoute error:", error);

        if (error.message?.includes("requis") || error.message?.includes("invalide")) {
          res.status(400).json({ error: error.message });
          return;
        }

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }

        if (error.message?.includes("ne peut pas être supprimé")) {
          res.status(403).json({ error: error.message });
          return;
        }

        res.status(500).json({
          error: error.message || "Erreur serveur lors de la suppression du support",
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

// ─────────────────────────────────────────
// ROUTE : Suppression de tous les supports d'un cours
// ─────────────────────────────────────────
export class DeleteSupportsByCoursRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DeleteSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DeleteSupportUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DeleteSupportsByCoursRoute("/supports/cours/:coursId", HttpMethod.DELETE, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway), rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR"])];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { coursId } = req.params;

        if (!coursId) {
          res.status(400).json({ error: "L'ID du cours est requis" });
          return;
        }

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(coursId)) {
          res.status(400).json({ error: "L'ID du cours doit être un UUID valide" });
          return;
        }

        const result = await this.usecase.deleteByCoursId(coursId);

        res.status(200).json({
          success: true,
          id: result.id,
          message: result.message,
        });
      } catch (error: any) {
        console.error("DeleteSupportsByCoursRoute error:", error);

        if (error.message?.includes("requis")) {
          res.status(400).json({ error: error.message });
          return;
        }

        res.status(500).json({
          error: error.message || "Erreur serveur lors de la suppression des supports",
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