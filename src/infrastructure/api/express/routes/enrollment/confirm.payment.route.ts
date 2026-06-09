// src/infrastructure/api/express/routes/enrollment/confirm.payment.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ConfirmPaymentUseCase } from "../../../../../usecases/enrollment_usecase/confirm.payment.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /admin/enrollments/{enrollmentId}/confirm-payment:
 *   post:
 *     summary: Confirmer le paiement d'une inscription
 *     description: |
 *       Permet à un administrateur ou un pédagogue de confirmer le paiement d'une inscription.
 *       Une fois le paiement confirmé, l'apprenant peut accéder à la formation.
 *       
 *       **Règles métier :**
 *       - Seul un ADMIN ou PEDAGOGIQUE peut confirmer un paiement
 *       - Le paiement doit être en statut "PENDING"
 *       - L'inscription doit être active
 *     tags:
 *       - Enrollment - Admin
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: enrollmentId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID unique de l'inscription
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               transactionId:
 *                 type: string
 *                 description: Identifiant de transaction (optionnel)
 *                 example: "TRX-123456789"
 *               commentaire:
 *                 type: string
 *                 description: Commentaire optionnel sur la confirmation
 *                 example: "Paiement reçu par virement bancaire"
 *     responses:
 *       200:
 *         description: Paiement confirmé avec succès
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
 *                       description: ID de l'inscription
 *                     status:
 *                       type: string
 *                       enum: [ACTIVE, COMPLETED, CANCELLED, SUSPENDED, EXPIRED]
 *                       description: Statut de l'inscription
 *                     paymentStatus:
 *                       type: string
 *                       enum: [PENDING, PAID, FAILED, REFUNDED]
 *                       description: Statut du paiement
 *                     amountPaid:
 *                       type: number
 *                       nullable: true
 *                       description: Montant payé
 *                     confirmedAt:
 *                       type: string
 *                       format: date-time
 *                       description: Date de confirmation
 *                     message:
 *                       type: string
 *                       description: Message de confirmation
 *       400:
 *         description: Erreur de validation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Le paiement n'est pas en attente"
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
 *       404:
 *         description: Inscription non trouvée
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Inscription non trouvée"
 */
export class ConfirmPaymentRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ConfirmPaymentUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ConfirmPaymentUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ConfirmPaymentRoute {
    return new ConfirmPaymentRoute(
      "/admin/enrollments/:enrollmentId/confirm-payment",
      HttpMethod.POST,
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
        const { enrollmentId } = req.params;
        const adminId = (req as any).user?.sub;
        const { transactionId, commentaire } = req.body;

        // Validation de l'ID
        if (!enrollmentId) {
          res.status(400).json({ 
            success: false, 
            error: "ID d'inscription requis" 
          });
          return;
        }

        // Validation UUID format
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(enrollmentId)) {
          res.status(400).json({ 
            success: false, 
            error: "L'ID d'inscription doit être un UUID valide" 
          });
          return;
        }

        // Validation admin
        if (!adminId) {
          res.status(401).json({ 
            success: false, 
            error: "Utilisateur non authentifié" 
          });
          return;
        }

        const result = await this.usecase.execute({
          enrollmentId,
          adminId,
          transactionId,
          commentaire
        });

        res.status(200).json({
          success: true,
          data: result
        });
      } catch (error: any) {
        console.error("ConfirmPaymentRoute error:", error);
        
        // Gestion des erreurs spécifiques
        if (error.message?.includes("non trouvée")) {
          res.status(404).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        if (error.message?.includes("pas en attente")) {
          res.status(400).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        if (error.message?.includes("non autorisé")) {
          res.status(403).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        res.status(500).json({ 
          success: false, 
          error: error.message || "Erreur serveur lors de la confirmation du paiement" 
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