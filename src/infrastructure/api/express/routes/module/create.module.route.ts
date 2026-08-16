// infrastructure/api/express/routes/module/create.module.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { CreateModuleUseCase } from "../../../../../usecases/module_usecase/create_module_usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { CloudinaryValidator } from "../../../../media/cloudinary.validator.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /modules:
 *   post:
 *     summary: Créer un module
 *     tags:
 *       - Modules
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
 *               - titre
 *               - ordre
 *               - duree
 *             properties:
 *               formationId:
 *                 type: string
 *               titre:
 *                 type: string
 *               description:
 *                 type: string
 *               ordre:
 *                 type: number
 *               duree:
 *                 type: number
 *               image:
 *                 type: string
 *                 example: "https://res.cloudinary.com/.../image.jpg"
 *               prerequisIds:
 *                 type: array
 *                 items:
 *                   type: string
 *               estGratuit:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Module créé avec succès
 *       400:
 *         description: Erreur de validation
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 */
export class CreateModuleRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateModuleUseCase, 
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: CreateModuleUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new CreateModuleRoute("/modules", HttpMethod.POST, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway), rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR"])];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const user = req.user as any;
        const files = req.files as any;

        // Vérification de l'utilisateur connecté
        if (!user || !user.sub) {
          res.status(401).json({
            success: false,
            message: "Utilisateur non authentifié",
          });
          return;
        }

        const imageRaw = files?.image?.[0]?.path ?? req.body.image ?? null;

        // Validation de l'image (obligatoire)
        const image = await CloudinaryValidator.validateImage(imageRaw);

        if (!image) {
          res.status(400).json({
            success: false,
            message: "L'image est obligatoire",
          });
          return;
        }

        // Validation des champs requis
        if (!req.body.formationId) {
          res.status(400).json({
            success: false,
            message: "L'ID de la formation est requis",
          });
          return;
        }

        if (!req.body.titre || req.body.titre.trim().length < 3) {
          res.status(400).json({
            success: false,
            message: "Le titre doit contenir au moins 3 caractères",
          });
          return;
        }

        if (!req.body.ordre) {
          res.status(400).json({
            success: false,
            message: "L'ordre du module est requis",
          });
          return;
        }

        const ordreNum = Number(req.body.ordre);
        if (isNaN(ordreNum) || ordreNum <= 0) {
          res.status(400).json({
            success: false,
            message: "L'ordre doit être un nombre supérieur à 0",
          });
          return;
        }

        if (!req.body.duree) {
          res.status(400).json({
            success: false,
            message: "La durée du module est requise",
          });
          return;
        }

        const dureeNum = Number(req.body.duree);
        if (isNaN(dureeNum) || dureeNum <= 0) {
          res.status(400).json({
            success: false,
            message: "La durée doit être un nombre supérieur à 0",
          });
          return;
        }

        if (dureeNum > 600) {
          res.status(400).json({
            success: false,
            message: "La durée ne peut pas dépasser 600 minutes (10 heures)",
          });
          return;
        }

        // Traitement des prérequis
        let prerequisIds: string[] = [];
        if (req.body.prerequisIds) {
          try {
            prerequisIds = typeof req.body.prerequisIds === "string"
              ? JSON.parse(req.body.prerequisIds)
              : req.body.prerequisIds;
          } catch {
            prerequisIds = [];
          }
        }

        // ─────────────────────────────────────────
        // EXÉCUTION DE L'USECASE AVEC createurId
        // ─────────────────────────────────────────
        const result = await this.usecase.execute({
          formationId: req.body.formationId,
          titre: req.body.titre.trim(),
          titreMg: req.body.titreMg?.trim() ?? null,
          description: req.body.description?.trim() ?? null,
          descriptionMg: req.body.descriptionMg?.trim() ?? null,
          ordre: ordreNum,
          duree: dureeNum,
          prerequisIds,
          estGratuit: req.body.estGratuit === "true" || req.body.estGratuit === true,
          validationHumaine: req.body.validationHumaine === "true" || req.body.validationHumaine === true,
          image,
          createurId: user.sub,
        });

        // result est de type CreateModuleOutputDTO (un objet simple, pas une entité avec toPublic)
        res.status(201).json({
          success: true,
          data: result, // ← Correction: result directement, pas result.toPublic()
        });
      } catch (error: any) {
        console.error("CreateModuleRoute error:", error);

        res.status(400).json({
          success: false,
          message: error.message || "Erreur lors de la création du module",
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