// src/infrastructure/api/express/routes/cours/list.detail.cours.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DetailCoursUseCase } from "../../../../../usecases/cours_usecase/list.detail.cours.js";
import { optionalAuthMiddleware } from "../../middlewares/optional.middleware.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";

import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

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
 *                         description:
 *                           type: string
 *                           nullable: true
 *                         type:
 *                           type: string
 *                         urlFichier:
 *                           type: string
 *                         mimeType:
 *                           type: string
 *                           nullable: true
 *                         tailleMo:
 *                           type: number
 *                           nullable: true
 *                         dureeSecondes:
 *                           type: integer
 *                           nullable: true
 *                         isStreamable:
 *                           type: boolean
 *                         isOfflineAllowed:
 *                           type: boolean
 *                         accessLevel:
 *                           type: string
 *                     module:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         id:
 *                           type: string
 *                           format: uuid
 *                         titre:
 *                           type: string
 *                         ordre:
 *                           type: integer
 *                         formationId:
 *                           type: string
 *                           format: uuid
 *                         formation:
 *                           type: object
 *                           nullable: true
 *                           properties:
 *                             id:
 *                               type: string
 *                               format: uuid
 *                             titre:
 *                               type: string
 *                             volet:
 *                               type: string
 *                               enum: [BUSINESS, FREELANCE]
 *                             niveau:
 *                               type: string
 *                               enum: [DEBUTANT, INTERMEDIAIRE, AVANCE]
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

  public static create(
    usecase: DetailCoursUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): DetailCoursRoute {
    return new DetailCoursRoute(
      "/cours/:id",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    // Middleware optionnel car le mode public ne nécessite pas d'auth
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const isPublic = req.query.public === "true" || req.query.public === "1";
        const user = (req as any).user;

        // ─────────────────────────────────────────
        // VALIDATION DE L'ID
        // ─────────────────────────────────────────
        if (!id) {
          res.status(400).json({ 
            success: false, 
            error: "L'ID du cours est requis" 
          });
          return;
        }

        // Validation du format UUID
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ 
            success: false, 
            error: "Format d'UUID invalide" 
          });
          return;
        }

        // ─────────────────────────────────────────
        // CAS PUBLIC (sans authentification)
        // ─────────────────────────────────────────
        if (isPublic) {
          const cours = await this.usecase.executePublic(id);

          res.status(200).json({
            success: true,
            data: cours,
          });
          return;
        }

        // ─────────────────────────────────────────
        // CAS AUTHENTIFIÉ
        // ─────────────────────────────────────────
        if (!user || !user.sub) {
          res.status(401).json({
            success: false,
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
            success: false,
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
          data: cours,
        });
      } catch (error: any) {
        console.error("DetailCoursRoute error:", error);

        // Erreur de validation
        if (error.message?.includes("requis") || error.message?.includes("invalide")) {
          res.status(400).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }

        // Cours non trouvé
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }

        // Accès non autorisé
        if (error.message?.includes("débloqué") || error.message?.includes("abonnement")) {
          res.status(403).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }

        // Erreur serveur par défaut
        res.status(500).json({
          success: false,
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

/**
 * @swagger
 * /cours/{id}/check-access:
 *   get:
 *     summary: Vérifie si l'utilisateur peut accéder à un cours
 *     tags:
 *       - Cours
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
 *         description: Résultat de la vérification d'accès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 accessible:
 *                   type: boolean
 *                 reason:
 *                   type: string
 *                   nullable: true
 *                 cours:
 *                   type: object
 *                   nullable: true
 *                   properties:
 *                     id:
 *                       type: string
 *                     titre:
 *                       type: string
 *                     typeCours:
 *                       type: string
 *                     estGratuit:
 *                       type: boolean
 *                     estDebloque:
 *                       type: boolean
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Cours non trouvé
 */
export class CheckCoursAccessRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailCoursUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: DetailCoursUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CheckCoursAccessRoute {
    return new CheckCoursAccessRoute(
      "/cours/:id/check-access",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const user = (req as any).user;

        if (!id) {
          res.status(400).json({ 
            success: false, 
            error: "L'ID du cours est requis" 
          });
          return;
        }

        if (!user || !user.sub) {
          res.status(401).json({ 
            success: false, 
            error: "Authentification requise" 
          });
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

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }

        res.status(500).json({
          success: false,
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