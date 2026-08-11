// src/interfaces/http/routes/support/detail.support.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DetailSupportUseCase } from "../../../../../usecases/support_usecase/list.detail.support.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { optionalAuthMiddleware } from "../../middlewares/optional.middleware.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /supports/{id}:
 *   get:
 *     summary: Récupère les détails d'un support par son ID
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
 *         description: ID unique du support
 *         example: "770e8400-e29b-41d4-a716-446655440002"
 *
 *       - in: query
 *         name: public
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Mode public (sans authentification)
 *
 *       - in: query
 *         name: includeCours
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Inclure les informations du cours associé
 *
 *     responses:
 *       200:
 *         description: Détails du support récupérés avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 support:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     coursId:
 *                       type: string
 *                     titre:
 *                       type: string
 *                     description:
 *                       type: string
 *                       nullable: true
 *                     type:
 *                       type: string
 *                     urlFichier:
 *                       type: string
 *                     isStreamable:
 *                       type: boolean
 *                     dureeSecondes:
 *                       type: integer
 *                       nullable: true
 *                     cours:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         id:
 *                           type: string
 *                         titre:
 *                           type: string
 *                         typeCours:
 *                           type: string
 *
 *       401:
 *         description: Non authentifié (requis pour les supports non gratuits)
 *
 *       403:
 *         description: Accès non autorisé (abonnement insuffisant)
 *
 *       404:
 *         description: Support non trouvé
 *
 *       500:
 *         description: Erreur serveur
 *
 * /supports/{id}/stream-url:
 *   get:
 *     summary: Récupère l'URL sécurisée pour le streaming
 *     tags:
 *       - Supports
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
 *         description: URL de streaming sécurisée
 *       403:
 *         description: Accès non autorisé
 *       404:
 *         description: Support non trouvé
 */
export class DetailSupportRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DetailSupportUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DetailSupportRoute("/supports/:id", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [optionalAuthMiddleware()];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const isPublic = req.query.public === "true" || req.query.public === "1";
        const includeCours = req.query.includeCours !== "false";
        const user = req.user as any;

        // ─────────────────────────────────────────
        // VALIDATION DE L'ID
        // ─────────────────────────────────────────
        if (!id) {
          res.status(400).json({ error: "L'ID du support est requis" });
          return;
        }

        // Validation du format UUID
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ error: "L'ID du support doit être un UUID valide" });
          return;
        }

        // ─────────────────────────────────────────
        // CAS PUBLIC
        // ─────────────────────────────────────────
        if (isPublic) {
          const support = await this.usecase.executePublic(id);
          res.status(200).json({
            success: true,
            support,
          });
          return;
        }

        // ─────────────────────────────────────────
        // CAS AUTHENTIFIÉ
        // ─────────────────────────────────────────
        if (!user) {
          res.status(401).json({
            error: "Authentification requise pour accéder à ce support",
          });
          return;
        }

        const userAccessLevel = "VIP";

        // Rôles créateurs (gestion de contenu) : accès direct sans gating apprenant.
        const isStaff =
          user.role === "ADMIN" ||
          user.role === "FORMATEUR" ||
          user.role === "MENTOR" ||
          user.role === "PEDAGOGIQUE";

        if (!isStaff) {
          // Vérification d'accès
          const accessCheck = await this.usecase.canAccess(id, user.sub, userAccessLevel);

          if (!accessCheck.accessible) {
            res.status(403).json({
              error: accessCheck.reason || "Accès non autorisé à ce support",
            });
            return;
          }
        }

        // Récupération des détails complets
        const support = await this.usecase.execute(id, {
          includeCours,
          includeModule: true,
          includeFormation: true,
          userId: user.sub,
          userAccessLevel,
        });

        res.status(200).json({
          success: true,
          support,
        });
      } catch (error: any) {
        console.error("DetailSupportRoute error:", error);

        if (error.message?.includes("requis") || error.message?.includes("invalide")) {
          res.status(400).json({ error: error.message });
          return;
        }

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }

        if (error.message?.includes("Accès non autorisé")) {
          res.status(403).json({ error: error.message });
          return;
        }

        res.status(500).json({
          error: error.message || "Erreur serveur lors de la récupération du support",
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
// ROUTE : Récupération de l'URL de streaming
// ─────────────────────────────────────────
export class SupportStreamUrlRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DetailSupportUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new SupportStreamUrlRoute("/supports/:id/stream-url", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[]{
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const user = req.user as any;

        if (!id) {
          res.status(400).json({ error: "L'ID du support est requis" });
          return;
        }

        if (!user) {
          res.status(401).json({ error: "Authentification requise" });
          return;
        }

        const userAccessLevel = "VIP";
        const accessCheck = await this.usecase.canAccess(id, userAccessLevel);

        if (!accessCheck.accessible) {
          res.status(403).json({
            error: accessCheck.reason || "Accès non autorisé",
          });
          return;
        }

        const streamUrl = await this.usecase.getSecureStreamUrl(id);

        res.status(200).json({
          success: true,
          streamUrl,
          expiresIn: 3600, // 1 heure
        });
      } catch (error: any) {
        console.error("SupportStreamUrlRoute error:", error);

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }

        if (error.message?.includes("streamable")) {
          res.status(400).json({ error: error.message });
          return;
        }

        res.status(500).json({
          error: error.message || "Erreur serveur",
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