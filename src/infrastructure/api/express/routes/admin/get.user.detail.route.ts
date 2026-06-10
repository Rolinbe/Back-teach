// src/infrastructure/api/express/routes/user/get.detail.user.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { GetUserDetailUseCase } from "../../../../../usecases/user_usecase/admin/get.user.detail.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /admin/users/{userId}:
 *   get:
 *     summary: Détail d'un utilisateur (Admin)
 *     description: |
 *       Permet à un administrateur ou pédagogue de consulter les détails complets d'un utilisateur.
 *       
 *       **Informations retournées :**
 *       - Informations personnelles (nom, email, téléphone, adresse)
 *       - Statut du compte (ACTIF, SUSPENDU, BLOQUE, INACTIF)
 *       - Rôle et volet
 *       - Statistiques (niveau global, progression, etc.)
 *       - Données de sécurité (tentatives de connexion, verrouillage)
 *     tags:
 *       - Admin
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de l'utilisateur à consulter
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     responses:
 *       200:
 *         description: Détails de l'utilisateur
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
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     email:
 *                       type: string
 *                       example: "jean.dupont@example.com"
 *                     nom:
 *                       type: string
 *                       example: "Dupont"
 *                     prenom:
 *                       type: string
 *                       example: "Jean"
 *                     pseudo:
 *                       type: string
 *                       nullable: true
 *                       example: "jdupont"
 *                     telephone:
 *                       type: string
 *                       nullable: true
 *                       example: "0612345678"
 *                     adresse:
 *                       type: string
 *                       nullable: true
 *                     cin:
 *                       type: string
 *                       nullable: true
 *                     role:
 *                       type: string
 *                       enum: [ADMIN, PEDAGOGIQUE, FORMATEUR, MENTOR, ABONNE]
 *                     volet:
 *                       type: string
 *                       enum: [BUSINESS, FREELANCE]
 *                     statut:
 *                       type: string
 *                       enum: [ACTIF, SUSPENDU, BLOQUE, INACTIF]
 *                     emailVerifie:
 *                       type: boolean
 *                     photoUrl:
 *                       type: string
 *                       format: binary
 *                     bio:
 *                       type: string
 *                       nullable: true
 *                     dateNaissance:
 *                       type: string
 *                       format: date
 *                       nullable: true
 *                     niveauGlobal:
 *                       type: integer
 *                       example: 42
 *                     noteMoyenne:
 *                       type: number
 *                       nullable: true
 *                       example: 4.5
 *                     derniereConnexion:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     loginAttempts:
 *                       type: integer
 *                       example: 0
 *                     lockUntil:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     emailVerifToken:
 *                       type: string
 *                       nullable: true
 *                     emailVerifExpires:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Erreur de validation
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
 *       404:
 *         description: Utilisateur non trouvé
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
 *                   example: "Utilisateur non trouvé"
 */
export class GetUserDetailRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: GetUserDetailUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: GetUserDetailUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): GetUserDetailRoute {
    return new GetUserDetailRoute(
      "/admin/users/:userId",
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
        const { userId } = req.params;
        const adminId = (req as any).user?.sub;

        // Validation de l'admin
        if (!adminId) {
          res.status(401).json({ 
            success: false, 
            error: "Non authentifié" 
          });
          return;
        }

        // Validation de l'ID utilisateur
        if (!userId) {
          res.status(400).json({ 
            success: false, 
            error: "userId requis" 
          });
          return;
        }

        // Validation du format UUID
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(userId)) {
          res.status(400).json({ 
            success: false, 
            error: "Format d'UUID invalide" 
          });
          return;
        }

        const result = await this.usecase.execute(adminId, userId);

        res.status(200).json({
          success: true,
          data: result
        });
      } catch (error: any) {
        console.error("GetUserDetailRoute error:", error);
        
        // Gestion des erreurs spécifiques
        if (error.message?.includes("non autorisé")) {
          res.status(403).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ 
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