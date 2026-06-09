// src/infrastructure/api/express/routes/enrollment/create.enrollment.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CreateEnrollmentUseCase } from "../../../../../usecases/enrollment_usecase/create.enrollment.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /enrollments:
 *   post:
 *     summary: S'inscrire à une formation
 *     description: |
 *       Permet à un apprenant de s'inscrire à une formation.
 *       
 *       **Règles métier :**
 *       - L'utilisateur doit être authentifié
 *       - La formation doit exister et être publiée
 *       - L'utilisateur ne doit pas être déjà inscrit
 *       - Pour les formations payantes, le paiement doit être effectué (statut PENDING)
 *       - Pour les formations gratuites, l'accès est immédiat
 *     tags:
 *       - Enrollment
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - formationId
 *             properties:
 *               formationId:
 *                 type: string
 *                 format: uuid
 *                 description: ID de la formation
 *                 example: "123e4567-e89b-12d3-a456-426614174000"
 *               amount:
 *                 type: number
 *                 description: Montant payé (optionnel, pour les formations payantes)
 *                 example: 50000
 *               paymentMethod:
 *                 type: string
 *                 description: Méthode de paiement (optionnel)
 *                 enum: [CARD, BANK_TRANSFER, MOBILE_MONEY, MANUAL]
 *                 example: "BANK_TRANSFER"
 *               expiresInDays:
 *                 type: integer
 *                 description: Durée d'accès en jours (optionnel)
 *                 example: 90
 *     responses:
 *       201:
 *         description: Inscription créée avec succès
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
 *                     userId:
 *                       type: string
 *                       description: ID de l'utilisateur
 *                     formationId:
 *                       type: string
 *                       description: ID de la formation
 *                     formationTitre:
 *                       type: string
 *                       description: Titre de la formation
 *                     enrolledAt:
 *                       type: string
 *                       format: date-time
 *                       description: Date d'inscription
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                       description: Date d'expiration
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
 *                     progressPercent:
 *                       type: integer
 *                       description: Pourcentage de progression
 *                     canAccess:
 *                       type: boolean
 *                       description: L'utilisateur peut-il accéder à la formation ?
 *       400:
 *         description: Erreur de validation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Vous êtes déjà inscrit à cette formation"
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
 *       404:
 *         description: Formation non trouvée
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Formation non trouvée"
 */
export class CreateEnrollmentRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateEnrollmentUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CreateEnrollmentUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CreateEnrollmentRoute {
    return new CreateEnrollmentRoute(
      "/enrollments",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ABONNE", "ADMIN", "PEDAGOGIQUE"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const userId = (req as any).user?.sub;
        const { formationId, amount, paymentMethod, expiresInDays } = req.body;

        // Validation de l'utilisateur
        if (!userId) {
          res.status(401).json({ 
            success: false, 
            error: "Utilisateur non authentifié" 
          });
          return;
        }

        // Validation formationId
        if (!formationId) {
          res.status(400).json({ 
            success: false, 
            error: "L'ID de la formation est requis" 
          });
          return;
        }

        // Validation UUID format
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(formationId)) {
          res.status(400).json({ 
            success: false, 
            error: "L'ID de la formation doit être un UUID valide" 
          });
          return;
        }

        // Validation du montant (si fourni)
        if (amount !== undefined && (typeof amount !== "number" || amount < 0)) {
          res.status(400).json({ 
            success: false, 
            error: "Le montant doit être un nombre positif" 
          });
          return;
        }

        // Validation de la méthode de paiement (si fournie)
        const validPaymentMethods = ["CARD", "BANK_TRANSFER", "MOBILE_MONEY", "MANUAL"];
        if (paymentMethod && !validPaymentMethods.includes(paymentMethod)) {
          res.status(400).json({ 
            success: false, 
            error: `Méthode de paiement invalide. Valeurs acceptées: ${validPaymentMethods.join(", ")}` 
          });
          return;
        }

        // Validation des jours d'expiration (si fournis)
        if (expiresInDays !== undefined && (typeof expiresInDays !== "number" || expiresInDays <= 0)) {
          res.status(400).json({ 
            success: false, 
            error: "Le nombre de jours d'expiration doit être un nombre positif" 
          });
          return;
        }

        const result = await this.usecase.execute({
          userId,
          formationId,
          amount,
          paymentMethod,
          expiresInDays
        });

        res.status(201).json({
          success: true,
          data: result
        });
      } catch (error: any) {
        console.error("CreateEnrollmentRoute error:", error);
        
        // Gestion des erreurs spécifiques
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        if (error.message?.includes("déjà inscrit")) {
          res.status(400).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        if (error.message?.includes("pas encore disponible")) {
          res.status(400).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        res.status(500).json({ 
          success: false, 
          error: error.message || "Erreur serveur lors de l'inscription" 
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