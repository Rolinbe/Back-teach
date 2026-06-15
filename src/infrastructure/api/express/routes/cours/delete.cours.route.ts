// src/interfaces/http/routes/cours/delete.cours.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DeleteCoursUseCase } from "../../../../../usecases/cours_usecase/delete.cours.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /cours/{id}:
 *   delete:
 *     summary: Supprime un cours par son ID
 *     tags:
 *       - Cours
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
 *         description: ID unique du cours à supprimer
 *         example: "660e8400-e29b-41d4-a716-446655440001"
 *
 *       - in: query
 *         name: reorder
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Réorganiser automatiquement les ordres des cours restants
 *
 *     responses:
 *       200:
 *         description: Cours supprimé avec succès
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
 *                   example: "Cours 'Introduction à Node.js' supprimé avec succès"
 *
 *       400:
 *         description: ID du cours invalide ou manquant
 *
 *       401:
 *         description: Non authentifié
 *
 *       403:
 *         description: Accès non autorisé (rôle ADMIN/PEDAGOGIQUE/FORMATEUR requis)
 *
 *       404:
 *         description: Cours non trouvé
 *
 *       500:
 *         description: Erreur serveur
 *
 * /cours/module/{moduleId}:
 *   delete:
 *     summary: Supprime tous les cours d'un module
 *     tags:
 *       - Cours
 *
 *     security:
 *       - cookieAuth: []
 *
 *     parameters:
 *       - in: path
 *         name: moduleId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID du module
 *
 *     responses:
 *       200:
 *         description: Cours supprimés avec succès
 *       400:
 *         description: ID du module invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 *       500:
 *         description: Erreur serveur
 */
export class DeleteCoursRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DeleteCoursUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DeleteCoursUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DeleteCoursRoute("/cours/:id", HttpMethod.DELETE, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway), rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR","MENTOR"])];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const reorderParam = req.query.reorder;
        
        // Déterminer si la réorganisation doit être effectuée
        // Par défaut true, sauf si reorder === "false"
        const shouldReorder = reorderParam !== "false";

        // ─────────────────────────────────────────
        // VALIDATION DE L'ID
        // ─────────────────────────────────────────
        if (!id) {
          res.status(400).json({ error: "L'ID du cours est requis" });
          return;
        }

        // Validation basique du format UUID (optionnelle)
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ error: "L'ID du cours doit être un UUID valide" });
          return;
        }

        // ─────────────────────────────────────────
        // EXÉCUTION DE L'USECASE
        // ─────────────────────────────────────────
        let result;
        if (shouldReorder) {
          result = await this.usecase.execute(id);
        } else {
          result = await this.usecase.deleteWithoutReorder(id);
        }

        res.status(200).json({
          success: true,
          id: result.id,
          message: result.message,
        });
      } catch (error: any) {
        console.error("DeleteCoursRoute error:", error);

        // Erreur de validation
        if (error.message?.includes("requis") || error.message?.includes("invalide")) {
          res.status(400).json({ error: error.message });
          return;
        }

        // Cours non trouvé
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }

        // Module non associé
        if (error.message?.includes("associé à un module")) {
          res.status(400).json({ error: error.message });
          return;
        }

        // Erreur serveur par défaut
        res.status(500).json({
          error: error.message || "Erreur serveur lors de la suppression du cours",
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
// ROUTE : Suppression de tous les cours d'un module
// ─────────────────────────────────────────
export class DeleteCoursByModuleRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DeleteCoursUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DeleteCoursUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DeleteCoursByModuleRoute("/cours/module/:moduleId", HttpMethod.DELETE, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway), rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR","MENTOR"])];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { moduleId } = req.params;

        // ─────────────────────────────────────────
        // VALIDATION DE L'ID
        // ─────────────────────────────────────────
        if (!moduleId) {
          res.status(400).json({ error: "L'ID du module est requis" });
          return;
        }

        // Validation basique du format UUID (optionnelle)
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(moduleId)) {
          res.status(400).json({ error: "L'ID du module doit être un UUID valide" });
          return;
        }

        // ─────────────────────────────────────────
        // EXÉCUTION DE L'USECASE
        // ─────────────────────────────────────────
        const result = await this.usecase.deleteByModuleId(moduleId);

        res.status(200).json({
          success: true,
          id: result.id,
          message: result.message,
        });
      } catch (error: any) {
        console.error("DeleteCoursByModuleRoute error:", error);

        if (error.message?.includes("requis")) {
          res.status(400).json({ error: error.message });
          return;
        }

        res.status(500).json({
          error: error.message || "Erreur serveur lors de la suppression des cours",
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