// src/infrastructure/api/express/routes/user/user.statistics.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { UserStatisticsUseCase } from "../../../../../usecases/user_usecase/admin/user.statistics.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /admin/users/stats:
 *   get:
 *     summary: Statistiques des utilisateurs (Admin)
 *     description: |
 *       Permet aux administrateurs et pédagogues de consulter les statistiques globales des utilisateurs.
 *       
 *       **Statistiques fournies :**
 *       - Total d'utilisateurs
 *       - Répartition par rôle (ADMIN, PEDAGOGIQUE, FORMATEUR, MENTOR, ABONNE)
 *       - Répartition par statut (ACTIF, SUSPENDU, BLOQUE, INACTIF)
 *       - Répartition par volet (BUSINESS, FREELANCE)
 *       - Utilisateurs actifs le mois dernier
 *       - Nouveaux utilisateurs ce mois-ci
 *       - Utilisateurs avec email vérifié
 *     tags:
 *       - Admin
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Statistiques récupérées avec succès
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
 *                     total:
 *                       type: integer
 *                       description: Nombre total d'utilisateurs
 *                       example: 1250
 *                     byRole:
 *                       type: object
 *                       properties:
 *                         ADMIN:
 *                           type: integer
 *                           example: 3
 *                         PEDAGOGIQUE:
 *                           type: integer
 *                           example: 8
 *                         FORMATEUR:
 *                           type: integer
 *                           example: 15
 *                         MENTOR:
 *                           type: integer
 *                           example: 42
 *                         ABONNE:
 *                           type: integer
 *                           example: 1182
 *                     byStatus:
 *                       type: object
 *                       properties:
 *                         ACTIF:
 *                           type: integer
 *                           example: 950
 *                         SUSPENDU:
 *                           type: integer
 *                           example: 120
 *                         BLOQUE:
 *                           type: integer
 *                           example: 80
 *                         INACTIF:
 *                           type: integer
 *                           example: 100
 *                     byVolet:
 *                       type: object
 *                       properties:
 *                         BUSINESS:
 *                           type: integer
 *                           example: 680
 *                         FREELANCE:
 *                           type: integer
 *                           example: 570
 *                     activeLastMonth:
 *                       type: integer
 *                       description: Utilisateurs actifs le mois dernier
 *                       example: 420
 *                     newThisMonth:
 *                       type: integer
 *                       description: Nouveaux utilisateurs ce mois
 *                       example: 85
 *                     emailVerified:
 *                       type: integer
 *                       description: Utilisateurs avec email vérifié
 *                       example: 890
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Non authentifié"
 *       403:
 *         description: Accès non autorisé (Admin ou Pédagogue uniquement)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Accès non autorisé"
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Erreur serveur"
 */
export class UserStatisticsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UserStatisticsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: UserStatisticsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): UserStatisticsRoute {
    return new UserStatisticsRoute(
      "/admin/users/stats",
      HttpMethod.GET,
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
        const adminId = (req as any).user?.sub;

        if (!adminId) {
          res.status(401).json({ 
            success: false, 
            error: "Non authentifié" 
          });
          return;
        }

        const result = await this.usecase.execute(adminId);

        res.status(200).json({
          success: true,
          data: result
        });
      } catch (error: any) {
        console.error("UserStatisticsRoute error:", error);
        
        if (error.message?.includes("non autorisé")) {
          res.status(403).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        res.status(500).json({ 
          success: false, 
          error: error.message || "Erreur serveur" 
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