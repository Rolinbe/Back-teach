// src/infrastructure/api/express/routes/enrollment/list.user.enrollments.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListUserEnrollmentsUseCase } from "../../../../../usecases/enrollment_usecase/list.user.enrollment.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /user/enrollments:
 *   get:
 *     summary: Liste des inscriptions de l'utilisateur connecté
 *     description: |
 *       Récupère la liste de toutes les inscriptions de l'utilisateur authentifié.
 *       Retourne les formations auxquelles l'utilisateur est inscrit avec leur progression.
 *       
 *       **Règles métier :**
 *       - L'utilisateur doit être authentifié
 *       - Les inscriptions sont triées par date d'inscription décroissante
 *       - Le champ `canAccess` indique si l'utilisateur peut accéder à la formation
 *     tags:
 *       - Enrollment
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Numéro de la page
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: Nombre d'éléments par page
 *         example: 10
 *     responses:
 *       200:
 *         description: Liste des inscriptions récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     enrollments:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             description: ID de l'inscription
 *                             example: "123e4567-e89b-12d3-a456-426614174000"
 *                           userId:
 *                             type: string
 *                             description: ID de l'utilisateur
 *                           formationId:
 *                             type: string
 *                             description: ID de la formation
 *                           formationTitre:
 *                             type: string
 *                             description: Titre de la formation
 *                             example: "Gestion de projet avancé"
 *                           enrolledAt:
 *                             type: string
 *                             format: date-time
 *                             description: Date d'inscription
 *                           expiresAt:
 *                             type: string
 *                             format: date-time
 *                             nullable: true
 *                             description: Date d'expiration de l'accès
 *                           status:
 *                             type: string
 *                             enum: [ACTIVE, COMPLETED, CANCELLED, SUSPENDED, EXPIRED]
 *                             description: Statut de l'inscription
 *                           paymentStatus:
 *                             type: string
 *                             enum: [PENDING, PAID, FAILED, REFUNDED]
 *                             description: Statut du paiement
 *                           amountPaid:
 *                             type: number
 *                             nullable: true
 *                             description: Montant payé
 *                           progressPercent:
 *                             type: integer
 *                             description: Pourcentage de progression
 *                             example: 45
 *                           canAccess:
 *                             type: boolean
 *                             description: L'utilisateur peut-il accéder à la formation ?
 *                             example: true
 *                     total:
 *                       type: integer
 *                       description: Nombre total d'inscriptions
 *                       example: 5
 *                     page:
 *                       type: integer
 *                       description: Page actuelle
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       description: Éléments par page
 *                       example: 10
 *                     totalPages:
 *                       type: integer
 *                       description: Nombre total de pages
 *                       example: 1
 *       400:
 *         description: Erreur de validation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "La page doit être supérieure à 0"
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Non authentifié"
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Erreur serveur"
 */
export class ListUserEnrollmentsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListUserEnrollmentsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListUserEnrollmentsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListUserEnrollmentsRoute {
    return new ListUserEnrollmentsRoute(
      "/user/enrollments",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway)
      // Pas de rbacMiddleware car l'utilisateur peut voir ses propres inscriptions
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const userId = (req as any).user?.sub;

        // Validation de l'utilisateur
        if (!userId) {
          res.status(401).json({ 
            success: false, 
            error: "Utilisateur non authentifié" 
          });
          return;
        }

        // Récupération et validation des paramètres de pagination
        let page = parseInt(req.query.page as string) || 1;
        let limit = parseInt(req.query.limit as string) || 10;

        if (page < 1) {
          res.status(400).json({ 
            success: false, 
            error: "La page doit être supérieure à 0" 
          });
          return;
        }

        if (limit < 1 || limit > 50) {
          res.status(400).json({ 
            success: false, 
            error: "La limite doit être comprise entre 1 et 50" 
          });
          return;
        }

        const result = await this.usecase.execute(userId, page, limit);

        res.status(200).json({
          success: true,
          data: result
        });
      } catch (error: any) {
        console.error("ListUserEnrollmentsRoute error:", error);
        res.status(500).json({ 
          success: false, 
          error: error.message || "Erreur serveur lors de la récupération des inscriptions" 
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