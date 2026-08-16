// src/infrastructure/api/express/routes/support/create.support.route.ts
import type {
  Request,
  Response,
  RequestHandler
} from "express";

import { Route, HttpMethod } from "../route";
import { CreateSupportUseCase } from "../../../../../usecases/support_usecase/.create.support.usecase";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { rbacMiddleware } from "../../middlewares/role.middleware";

import { CloudinaryValidator } from "../../../../media/cloudinary.validator";

import {
  ACCESSLEVEL,
  TYPE_SUPPORT
} from "../../../../../shared/constant";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway";

/**
 * @swagger
 * /supports:
 *   post:
 *     summary: Ajouter un support à un cours
 *     tags:
 *       - Supports
 *
 *     security:
 *       - cookieAuth: []
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - coursId
 *               - titre
 *               - type
 *               - ordre
 *               - urlFichier
 *
 *             properties:
 *
 *               coursId:
 *                 type: string
 *                 example: "271305eb-9a72-46c9-8098-f82da2c6a751"
 *
 *               titre:
 *                 type: string
 *                 example: "Guide PDF Spring Boot"
 *
 *               description:
 *                 type: string
 *                 example: "Documentation complète"
 *
 *               type:
 *                 type: string
 *                 enum:
 *                   - VIDEO
 *                   - PDF
 *                   - AUDIO
 *                   - TEXTE
 *                   - SLIDES
 *                   - EXERCICE_PRATIQUE
 *
 *               urlFichier:
 *                 type: string
 *                 example: "https://res.cloudinary.com/demo/file.pdf"
 *
 *               mimeType:
 *                 type: string
 *                 example: "application/pdf"
 *
 *               tailleMo:
 *                 type: number
 *                 example: 5.6
 *
 *               dureeSecondes:
 *                 type: number
 *                 example: 1200
 *
 *               ordre:
 *                 type: number
 *                 example: 1
 *
 *               accessLevel:
 *                 type: string
 *                 enum:
 *                   - FREE
 *                   - PREMIUM
 *                   - VIP
 *
 *     responses:
 *       201:
 *         description: Support créé avec succès
 *
 *       400:
 *         description: Validation error
 *
 *       401:
 *         description: Unauthorized
 *
 *       403:
 *         description: Forbidden
 */
export class CreateSupportRoute implements Route {

  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: CreateSupportUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new CreateSupportRoute(
      "/supports",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware([
        "ADMIN",
        "PEDAGOGIQUE",
        "FORMATEUR",
        "MENTOR"
      ])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const files = req.files as any;
        
        const userId = (req as any).user?.sub;

        const {
          coursId,
          titre,
          titreMg,
          description,
          descriptionMg,
          type,
          mimeType,
          ordre,
          accessLevel,
          dureeSecondes
        } = req.body;

        // Validation des champs requis
        if (!userId) {
          res.status(401).json({
            success: false,
            message: "Utilisateur non authentifié"
          });
          return;
        }

        const rawUrl = files?.support?.[0]?.path ?? req.body.urlFichier ?? null;

        if (!rawUrl) {
          res.status(400).json({
            success: false,
            message: "Fichier support obligatoire"
          });
          return;
        }

        if (!type || !Object.values(TYPE_SUPPORT).includes(type)) {
          res.status(400).json({
            success: false,
            message: "Type de support invalide"
          });
          return;
        }

        // Limite stricte CDC M08 : le mentor partage des ressources documentaires
        // complémentaires, il ne téléverse pas de vidéos/audios principales.
        const userRole = (req as any).user?.role;
        if (userRole === "MENTOR" && (type === "VIDEO" || type === "AUDIO")) {
          res.status(403).json({
            success: false,
            message: "Le mentor ne peut pas téléverser de vidéo ou audio, uniquement des ressources documentaires"
          });
          return;
        }

        if (!coursId) {
          res.status(400).json({
            success: false,
            message: "coursId est requis"
          });
          return;
        }

        if (!ordre || isNaN(Number(ordre))) {
          res.status(400).json({
            success: false,
            message: "ordre est requis et doit être un nombre"
          });
          return;
        }

        // ✅ Validation avec fullValidation = false (plus rapide et fiable)
        // Pour une validation complète, passer true comme 3ème paramètre
        const validatedUrl = await CloudinaryValidator.validateSupport(
          type, 
          rawUrl, 
          false  // false = validation basique (recommandé), true = validation complète
        );

        if (!validatedUrl) {
          res.status(400).json({
            success: false,
            message: "URL de fichier invalide"
          });
          return;
        }

        const result = await this.usecase.execute({
          coursId,
          titre,
          titreMg: titreMg?.trim() ?? null,
          description: description || null,
          descriptionMg: descriptionMg?.trim() ?? null,
          type,
          urlFichier: validatedUrl,
          mimeType: mimeType ?? null,
          tailleMo: req.body.tailleMo ? Number(req.body.tailleMo) : null,
          dureeSecondes: dureeSecondes ? Number(dureeSecondes) : null,
          ordre: Number(ordre),
          accessLevel: accessLevel ?? ACCESSLEVEL.FREE,
          createurId: userId
        });

        res.status(201).json({
          success: true,
          data: {
            id: result.id,
            coursId: result.coursId,
            titre: result.titre,
            titreMg: result.titreMg,
            description: result.description,
            descriptionMg: result.descriptionMg,
            type: result.type,
            urlFichier: result.urlFichier,
            mimeType: result.mimeType,
            tailleMo: result.tailleMo,
            dureeSecondes: result.dureeSecondes,
            ordre: result.ordre,
            isStreamable: result.isStreamable,
            isOfflineAllowed: result.isOfflineAllowed,
            accessLevel: result.accessLevel,
            status: result.status,
            version: result.version,
            createdAt: result.createdAt
          }
        });

      } catch (error: any) {
        console.error("Erreur création support:", error);
        
        // Gestion des erreurs plus précise
        let errorMessage = error.message ?? "Erreur création support";
        let statusCode = 400;
        
        if (errorMessage.includes("authentifié")) {
          statusCode = 401;
        } else if (errorMessage.includes("autorisation") || errorMessage.includes("rbac")) {
          statusCode = 403;
        }
        
        res.status(statusCode).json({
          success: false,
          message: errorMessage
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