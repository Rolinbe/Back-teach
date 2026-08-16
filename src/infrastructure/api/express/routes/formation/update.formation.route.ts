// src/infrastructure/api/express/routes/formation/update.formation.route.ts
import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { UpdateFormationUseCase } from "../../../../../usecases/formation_usecase/update.formation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

import type {
  Volet,
  FormationNiveau
} from "../../../../../shared/constant.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import { CloudinaryValidator } from "../../../../media/cloudinary.validator.js";

/**
 * @openapi
 * /formations/{id}:
 *   patch:
 *     tags:
 *       - Formation
 *     summary: Mise à jour d'une formation
 *     description: Met à jour une formation existante (ADMIN, PEDAGOGIQUE, FORMATEUR uniquement)
 *     security:
 *        - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la formation
 *         schema:
 *           type: string
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titre:
 *                 type: string
 *                 example: "Formation TypeScript Avancé"
 *               description:
 *                 type: string
 *                 example: "Apprendre TypeScript proprement"
 *               objectifs:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Comprendre TS", "Clean Architecture"]
 *               volet:
 *                 type: string
 *                 enum: [BUSINESS, FREELANCE]
 *               niveau:
 *                 type: string
 *                 enum: [DEBUTANT, INTERMEDIAIRE, AVANCE]
 *               dureeEstimee:
 *                 type: number
 *                 example: 120
 *               imageUrl:
 *                 type: string
 *                 nullable: true
 *               previewUrl:
 *                 type: string
 *                 nullable: true
 *
 *     responses:
 *       200:
 *         description: Formation mise à jour avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *
 *       400:
 *         description: Erreur de validation
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Non autorisé
 *       500:
 *         description: Erreur serveur
 */

export class UpdateFormationRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdateFormationUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: UpdateFormationUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): UpdateFormationRoute {
    return new UpdateFormationRoute(
      "/formations/:id",
      HttpMethod.PATCH,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const formationId = req.params.id;

        if (!formationId) {
          res.status(400).json({
            success: false,
            message: "formationId manquant"
          });
          return;
        }

        let {
          titre,
          titreMg,
          description,
          descriptionMg,
          objectifs,
          volet,
          niveau,
          dureeEstimee,
          imageUrl,
          previewUrl
        } = req.body;

        // ✅ Valider l'URL de l'image si fournie
        if (imageUrl !== undefined) {
          if (imageUrl === null || imageUrl === "") {
            imageUrl = null;
          } else {
            try {
              imageUrl = await CloudinaryValidator.validateImage(imageUrl, false);
            } catch (error) {
              res.status(400).json({
                success: false,
                message: `Image invalide: ${error instanceof Error ? error.message : "URL non valide"}`
              });
              return;
            }
          }
        }

        // ✅ Valider l'URL de la vidéo si fournie
        if (previewUrl !== undefined) {
          if (previewUrl === null || previewUrl === "") {
            previewUrl = null;
          } else {
            try {
              previewUrl = await CloudinaryValidator.validateVideo(previewUrl, false);
            } catch (error) {
              res.status(400).json({
                success: false,
                message: `Vidéo invalide: ${error instanceof Error ? error.message : "URL non valide"}`
              });
              return;
            }
          }
        }

        // ✅ Construire l'objet DTO sans les propriétés undefined
        const updateData: {
          formationId: string;
          titre?: string;
          titreMg?: string | null;
          description?: string;
          descriptionMg?: string | null;
          objectifs?: string[];
          volet?: Volet;
          niveau?: FormationNiveau;
          dureeEstimee?: number;
          imageUrl?: string | null;
          previewUrl?: string | null;
        } = {
          formationId
        };

        // Ajouter les propriétés uniquement si elles sont définies
        if (titre !== undefined) updateData.titre = titre;
        if (titreMg !== undefined) updateData.titreMg = titreMg?.trim() ?? null;
        if (description !== undefined) updateData.description = description;
        if (descriptionMg !== undefined) updateData.descriptionMg = descriptionMg?.trim() ?? null;
        if (objectifs !== undefined) updateData.objectifs = objectifs;
        if (volet !== undefined) updateData.volet = volet as Volet;
        if (niveau !== undefined) updateData.niveau = niveau as FormationNiveau;
        if (dureeEstimee !== undefined) {
          updateData.dureeEstimee = typeof dureeEstimee === 'number' ? dureeEstimee : Number(dureeEstimee);
        }
        if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
        if (previewUrl !== undefined) updateData.previewUrl = previewUrl;

        const result = await this.usecase.execute(updateData as any);

        res.status(200).json({
          success: true,
          message: "Formation mise à jour avec succès",
          data: result.toPublic ? result.toPublic() : result
        });
      } catch (error: any) {
        console.error("UpdateFormationRoute error:", error);
        res.status(400).json({
          success: false,
          message: error.message || "Erreur lors de la mise à jour"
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