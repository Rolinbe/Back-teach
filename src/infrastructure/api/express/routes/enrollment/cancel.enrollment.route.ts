// src/infrastructure/api/express/routes/enrollment/cancel.payment.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CancelPaymentUseCase } from "../../../../../usecases/enrollment_usecase/cancel.payment.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /admin/enrollments/{enrollmentId}/cancel-payment:
 *   post:
 *     summary: Annuler un paiement en attente (Admin)
 *     description: |
 *       Permet à un administrateur ou pédagogue d'annuler un paiement en attente.
 *       L'inscription sera alors annulée (statut CANCELLED).
 *       
 *       **Règles métier :**
 *       - Seul un ADMIN ou PEDAGOGIQUE peut annuler un paiement
 *       - Le paiement doit être en statut "PENDING"
 *       - Une raison doit être fournie (minimum 5 caractères)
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
 *         description: ID de l'inscription
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 minLength: 5
 *                 description: Raison de l'annulation du paiement
 *                 example: "Paiement non reçu après 14 jours"
 *     responses:
 *       200:
 *         description: Paiement annulé avec succès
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
 *                       description: Statut de l'inscription (sera CANCELLED)
 *                     paymentStatus:
 *                       type: string
 *                       enum: [PENDING, PAID, FAILED, REFUNDED]
 *                       description: Statut du paiement
 *                     amountPaid:
 *                       type: number
 *                       nullable: true
 *                       description: Montant annulé
 *                     confirmedAt:
 *                       type: string
 *                       format: date-time
 *                       description: Date de l'annulation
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
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Seul un paiement en attente peut être annulé"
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
 *         description: Accès non autorisé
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
 *         description: Inscription non trouvée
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
 *                   example: "Inscription non trouvée"
 */
export class CancelPaymentRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CancelPaymentUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CancelPaymentUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CancelPaymentRoute {
    return new CancelPaymentRoute(
      "/admin/enrollments/:enrollmentId/cancel-payment",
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
        const { reason } = req.body;

        // Validation de l'ID d'inscription
        if (!enrollmentId) {
          res.status(400).json({ 
            success: false, 
            error: "L'ID de l'inscription est requis" 
          });
          return;
        }

        // Validation UUID format
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(enrollmentId)) {
          res.status(400).json({ 
            success: false, 
            error: "L'ID de l'inscription doit être un UUID valide" 
          });
          return;
        }

        // Validation de l'admin
        if (!adminId) {
          res.status(401).json({ 
            success: false, 
            error: "Utilisateur non authentifié" 
          });
          return;
        }

        // Validation de la raison
        if (!reason) {
          res.status(400).json({ 
            success: false, 
            error: "La raison de l'annulation est requise" 
          });
          return;
        }

        if (reason.trim().length < 5) {
          res.status(400).json({ 
            success: false, 
            error: "La raison doit contenir au moins 5 caractères" 
          });
          return;
        }

        const result = await this.usecase.execute({
          enrollmentId,
          adminId,
          reason
        });

        res.status(200).json({
          success: true,
          data: result
        });
      } catch (error: any) {
        console.error("CancelPaymentRoute error:", error);
        
        // Gestion des erreurs spécifiques
        if (error.message?.includes("non trouvée")) {
          res.status(404).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        if (error.message?.includes("en attente")) {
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
          error: error.message || "Erreur serveur lors de l'annulation du paiement" 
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