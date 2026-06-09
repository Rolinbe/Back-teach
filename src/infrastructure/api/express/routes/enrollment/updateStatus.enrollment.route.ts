// src/infrastructure/api/express/routes/enrollment/update.status.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { UpdateEnrollmentStatusUseCase } from "../../../../../usecases/enrollment_usecase/update.enrollment.status.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /admin/enrollments/{enrollmentId}/status:
 *   patch:
 *     summary: Changer le statut d'une inscription (Admin)
 *     description: |
 *       Permet à un administrateur ou pédagogue de modifier le statut d'une inscription.
 *       
 *       **Transitions autorisées :**
 *       - ACTIVE → COMPLETED, CANCELLED, SUSPENDED
 *       - SUSPENDED → ACTIVE, CANCELLED
 *       - COMPLETED, CANCELLED, EXPIRED : aucune transition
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
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, COMPLETED, CANCELLED, SUSPENDED, EXPIRED]
 *                 description: Nouveau statut de l'inscription
 *                 example: "SUSPENDED"
 *               reason:
 *                 type: string
 *                 description: Raison du changement (requis pour CANCELLED et SUSPENDED)
 *                 example: "Non-paiement après 30 jours"
 *     responses:
 *       200:
 *         description: Statut mis à jour avec succès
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
 *                     status:
 *                       type: string
 *                     paymentStatus:
 *                       type: string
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
 *                   example: "Transition non autorisée : ACTIVE → EXPIRED. Transitions autorisées : COMPLETED, CANCELLED, SUSPENDED"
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
export class UpdateEnrollmentStatusRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdateEnrollmentStatusUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: UpdateEnrollmentStatusUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): UpdateEnrollmentStatusRoute {
    return new UpdateEnrollmentStatusRoute(
      "/admin/enrollments/:enrollmentId/status",
      HttpMethod.PATCH,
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
        const { status, reason } = req.body;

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

        // Validation du statut
        if (!status) {
          res.status(400).json({ 
            success: false, 
            error: "Le statut est requis" 
          });
          return;
        }

        const validStatuses = ["ACTIVE", "COMPLETED", "CANCELLED", "SUSPENDED", "EXPIRED"];
        if (!validStatuses.includes(status)) {
          res.status(400).json({ 
            success: false, 
            error: `Statut invalide. Valeurs acceptées: ${validStatuses.join(", ")}` 
          });
          return;
        }

        // Validation de la raison pour CANCELLED et SUSPENDED
        if ((status === "CANCELLED" || status === "SUSPENDED") && (!reason || reason.trim().length < 5)) {
          res.status(400).json({ 
            success: false, 
            error: "Une raison d'au moins 5 caractères est requise pour ce changement de statut" 
          });
          return;
        }

        const result = await this.usecase.execute({
          enrollmentId,
          status,
          reason,
          adminId
        });

        res.status(200).json({
          success: true,
          data: result
        });
      } catch (error: any) {
        console.error("UpdateEnrollmentStatusRoute error:", error);
        
        // Gestion des erreurs spécifiques
        if (error.message?.includes("non trouvée")) {
          res.status(404).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        if (error.message?.includes("Transition non autorisée")) {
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
          error: error.message || "Erreur serveur lors de la mise à jour du statut" 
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