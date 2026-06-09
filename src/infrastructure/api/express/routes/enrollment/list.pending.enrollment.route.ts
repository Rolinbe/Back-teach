// src/infrastructure/api/express/routes/enrollment/pending.payments.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListPendingPaymentsUseCase } from "../../../../../usecases/enrollment_usecase/list.paiement.pending.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /admin/payments/pending:
 *   get:
 *     summary: Liste des paiements en attente
 *     description: |
 *       Récupère la liste de toutes les inscriptions avec un paiement en attente.
 *       Permet aux administrateurs et pédagogues de visualiser les paiements à confirmer.
 *       
 *       **Règles métier :**
 *       - Seul un ADMIN ou PEDAGOGIQUE peut accéder à cette liste
 *       - Retourne les paiements avec le statut "PENDING"
 *       - Tri par date d'inscription décroissante
 *     tags:
 *       - Enrollment - Admin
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
 *           maximum: 100
 *           default: 20
 *         description: Nombre d'éléments par page
 *         example: 20
 *     responses:
 *       200:
 *         description: Liste des paiements en attente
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
 *                     payments:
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
 *                           amountPaid:
 *                             type: number
 *                             nullable: true
 *                             description: Montant à payer
 *                             example: 50000
 *                           paymentStatus:
 *                             type: string
 *                             enum: [PENDING, PAID, FAILED, REFUNDED]
 *                             description: Statut du paiement
 *                           paymentMethod:
 *                             type: string
 *                             nullable: true
 *                             description: Méthode de paiement
 *                             example: "BANK_TRANSFER"
 *                           transactionId:
 *                             type: string
 *                             nullable: true
 *                             description: ID de transaction
 *                           enrolledAt:
 *                             type: string
 *                             format: date-time
 *                             description: Date d'inscription
 *                           isPaid:
 *                             type: boolean
 *                             description: Est-ce que le paiement est effectué ?
 *                           isAwaitingPayment:
 *                             type: boolean
 *                             description: Est-ce en attente de paiement ?
 *                           daysSinceEnrollment:
 *                             type: integer
 *                             description: Jours écoulés depuis l'inscription
 *                     total:
 *                       type: integer
 *                       description: Nombre total de paiements en attente
 *                       example: 15
 *                     totalAmount:
 *                       type: number
 *                       description: Montant total des paiements en attente
 *                       example: 750000
 *                     page:
 *                       type: integer
 *                       description: Page actuelle
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       description: Éléments par page
 *                       example: 20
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
 *       403:
 *         description: Accès non autorisé
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Accès non autorisé"
 */
export class ListPendingPaymentsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListPendingPaymentsUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListPendingPaymentsUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListPendingPaymentsRoute {
    return new ListPendingPaymentsRoute(
      "/admin/payments/pending",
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
        
        // Validation de l'admin
        if (!adminId) {
          res.status(401).json({ 
            success: false, 
            error: "Utilisateur non authentifié" 
          });
          return;
        }

        // Récupération et validation des paramètres de pagination
        let page = parseInt(req.query.page as string) || 1;
        let limit = parseInt(req.query.limit as string) || 20;

        if (page < 1) {
          res.status(400).json({ 
            success: false, 
            error: "La page doit être supérieure à 0" 
          });
          return;
        }

        if (limit < 1 || limit > 100) {
          res.status(400).json({ 
            success: false, 
            error: "La limite doit être comprise entre 1 et 100" 
          });
          return;
        }

        const result = await this.usecase.execute(adminId, page, limit);

        res.status(200).json({
          success: true,
          data: result
        });
      } catch (error: any) {
        console.error("ListPendingPaymentsRoute error:", error);
        
        if (error.message?.includes("non autorisé")) {
          res.status(403).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        res.status(500).json({ 
          success: false, 
          error: error.message || "Erreur serveur lors de la récupération des paiements" 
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