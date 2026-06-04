// src/interfaces/http/routes/cours/detail.cours.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DetailCoursUseCase } from "../../../../../usecases/cours_usecase/list.detail.cours.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /cours/{id}:
 *   get:
 *     summary: Récupère les détails d'un cours par son ID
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
 *         description: ID unique du cours
 *         example: "660e8400-e29b-41d4-a716-446655440001"
 *
 *       - in: query
 *         name: public
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Mode public (sans authentification, sans progression)
 *
 *     responses:
 *       200:
 *         description: Détails du cours récupérés avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 cours:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     moduleId:
 *                       type: string
 *                       format: uuid
 *                     titre:
 *                       type: string
 *                     description:
 *                       type: string
 *                       nullable: true
 *                     ordre:
 *                       type: integer
 *                     dureeMinutes:
 *                       type: integer
 *                     typeCours:
 *                       type: string
 *                       enum: [THEORIQUE, PRATIQUE, QUIZ, PROJET]
 *                     resume:
 *                       type: string
 *                       nullable: true
 *                     estGratuit:
 *                       type: boolean
 *                     estDebloque:
 *                       type: boolean
 *                     vueCount:
 *                       type: integer
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                     support:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         id:
 *                           type: string
 *                         titre:
 *                           type: string
 *                         type:
 *                           type: string
 *                         urlFichier:
 *                           type: string
 *                         isStreamable:
 *                           type: boolean
 *                         dureeSecondes:
 *                           type: integer
 *                           nullable: true
 *                     module:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         titre:
 *                           type: string
 *                         ordre:
 *                           type: integer
 *                         formationId:
 *                           type: string
 *                         formation:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                             titre:
 *                               type: string
 *                             volet:
 *                               type: string
 *                             niveau:
 *                               type: string
 *                     progression:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         estComplete:
 *                           type: boolean
 *                         tempsPasse:
 *                           type: integer
 *                         derniereLecture:
 *                           type: string
 *                           format: date-time
 *                           nullable: true
 *
 *       401:
 *         description: Non authentifié (requis pour les cours non gratuits)
 *
 *       403:
 *         description: Accès non autorisé (cours non débloqué ou besoin abonnement premium)
 *
 *       404:
 *         description: Cours non trouvé
 *
 *       500:
 *         description: Erreur serveur
 */
export class DetailCoursRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailCoursUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DetailCoursUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DetailCoursRoute("/cours/:id", HttpMethod.GET, usecase,refreshTokenGateway);
  }

  // ─────────────────────────────
  // MIDDLEWARES
  // ─────────────────────────────
  public getMiddlewares(): RequestHandler[] {
    // Middleware optionnel car le mode public ne nécessite pas d'auth
    return [authMiddleware(this.refreshTokenGateway)];
  }

  // ─────────────────────────────
  // HANDLER
  // ─────────────────────────────
  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const isPublic = req.query.public === "true" || req.query.public === "1";
        const user = req.user as any;

        // ─────────────────────────────────────────
        // VALIDATION DE L'ID
        // ─────────────────────────────────────────
        if (!id) {
          res.status(400).json({ error: "L'ID du cours est requis" });
          return;
        }

        // ─────────────────────────────────────────
        // CAS PUBLIC (sans authentification)
        // ─────────────────────────────────────────
        if (isPublic) {
          const cours = await this.usecase.executePublic(id);

          res.status(200).json({
            success: true,
            cours,
          });
          return;
        }

        // ─────────────────────────────────────────
        // CAS AUTHENTIFIÉ
        // ─────────────────────────────────────────
        if (!user) {
          res.status(401).json({
            error: "Authentification requise pour accéder à ce cours",
          });
          return;
        }

        // ─────────────────────────────────────────
        // VÉRIFICATION D'ACCÈS
        // ─────────────────────────────────────────
        const userAccessLevel = user.accessLevel || "FREE";
        const accessCheck = await this.usecase.canAccess(id, user.sub, userAccessLevel);

        if (!accessCheck.accessible) {
          res.status(403).json({
            error: accessCheck.reason || "Accès non autorisé à ce cours",
          });
          return;
        }

        // ─────────────────────────────────────────
        // RÉCUPÉRATION DES DÉTAILS COMPLETS
        // ─────────────────────────────────────────
        const cours = await this.usecase.execute(id, {
          includeSupport: true,
          includeModule: true,
          includeFormation: true,
          userId: user.sub,
        });

        res.status(200).json({
          success: true,
          cours,
        });
      } catch (error: any) {
        console.error("DetailCoursRoute error:", error);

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

        // Accès non autorisé
        if (error.message?.includes("débloqué") || error.message?.includes("abonnement")) {
          res.status(403).json({ error: error.message });
          return;
        }

        // Erreur serveur par défaut
        res.status(500).json({
          error: error.message || "Erreur serveur lors de la récupération du cours",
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
// ROUTE SPÉCIFIQUE : Vérification d'accès
// ─────────────────────────────────────────
export class CheckCoursAccessRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailCoursUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DetailCoursUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new CheckCoursAccessRoute("/cours/:id/check-access", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const user = req.user as any;

        if (!id) {
          res.status(400).json({ error: "L'ID du cours est requis" });
          return;
        }

        if (!user) {
          res.status(401).json({ error: "Authentification requise" });
          return;
        }

        const userAccessLevel = user.accessLevel || "FREE";
        const accessCheck = await this.usecase.canAccess(id, user.sub, userAccessLevel);

        res.status(200).json({
          success: true,
          accessible: accessCheck.accessible,
          reason: accessCheck.reason || null,
          cours: accessCheck.cours
            ? {
                id: accessCheck.cours.id,
                titre: accessCheck.cours.titre,
                typeCours: accessCheck.cours.typeCours,
                estGratuit: accessCheck.cours.estGratuit,
                estDebloque: accessCheck.cours.estDebloque,
              }
            : null,
        });
      } catch (error: any) {
        console.error("CheckCoursAccessRoute error:", error);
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