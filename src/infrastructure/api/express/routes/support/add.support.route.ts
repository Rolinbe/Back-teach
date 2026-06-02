// src/infrastructure/api/express/routes/support/create.support.route.ts

import type {
  Request,
  Response,
  RequestHandler
} from "express";

import { Route, HttpMethod } from "../route";


import { CreateSupportUseCase } from "../../../../../usecases/support_usecase/support.usecase";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { rbacMiddleware } from "../../middlewares/role.middleware";

import { CloudinaryValidator } from "../../../../media/cloudinary.validator";

import {
  ACCESSLEVEL,
  TYPE_SUPPORT
} from "../../../../../shared/constant";

/**
 * @swagger
 * /supports:
 *   post:
 *     summary: Ajouter un support à un module
 *     tags:
 *       - Support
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
 *               - moduleId
 *               - titre
 *               - type
 *               - ordre
 *               - urlFichier
 *
 *             properties:
 *
 *               moduleId:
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
    private readonly usecase: CreateSupportUseCase
  ) {}

  public static create(usecase: CreateSupportUseCase) {
    return new CreateSupportRoute(
      "/supports",
      HttpMethod.POST,
      usecase
    );
  }

  public getMiddlewares() {
    return [
      authMiddleware,
      rbacMiddleware([
        "ADMIN",
        "PEDAGOGIQUE",
        "FORMATEUR"
      ])
    ];
  }

  public getHandler(): RequestHandler {

    return async (
      req: Request,
      res: Response
    ): Promise<void> => {

      try {

        const files = req.files as any;

        const {
          moduleId,
          titre,
          description,
          type,
          mimeType,
          ordre,
          accessLevel,
          dureeSecondes
        } = req.body;

        const rawUrl =
          files?.support?.[0]?.path ??
          req.body.urlFichier ??
          null;

        if (!rawUrl) {
          res.status(400).json({
            success: false,
            message: "Fichier support obligatoire"
          });
          return;
        }

        // 🔥 VALIDATION UNIQUE CENTRALISÉE
        const validatedUrl =
          await CloudinaryValidator.validateSupport(
            type,
            rawUrl
          );

        const result =
          await this.usecase.execute({

            moduleId,

            titre,

            description,

            type,

            urlFichier: validatedUrl!,

            mimeType: mimeType ?? null,

            tailleMo: req.body.tailleMo
              ? Number(req.body.tailleMo)
              : null,

            dureeSecondes: req.body.dureeSecondes
              ? Number(req.body.dureeSecondes)
              : null,

            ordre: Number(ordre),

            accessLevel:
              accessLevel ?? ACCESSLEVEL.FREE
          });

        res.status(201).json({
          success: true,
          data: result.toPublic()
        });

      } catch (error: any) {

        res.status(400).json({
          success: false,
          message: error.message ?? "Erreur création support"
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