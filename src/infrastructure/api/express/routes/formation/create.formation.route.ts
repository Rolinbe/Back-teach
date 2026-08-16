// src/interfaces/http/routes/formation/create.formation.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CreateFormationUseCase } from "../../../../../usecases/formation_usecase/create.formation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { CloudinaryValidator } from "../../../../media/cloudinary.validator.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import { FORMATION_DUREE_MIN } from "../../../../../shared/constant.js";

/**
 * @swagger
 * /formations:
 *   post:
 *     summary: Créer une nouvelle formation
 *     tags: [Formation]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - titre
 *               - description
 *               - objectifs
 *               - volet
 *               - niveau
 *               - dureeEstimee
 *               - image
 *               - video
 *             properties:
 *               titre:
 *                 type: string
 *               description:
 *                 type: string
 *               objectifs:
 *                 type: array
 *                 items: { type: string }
 *               volet:
 *                 type: string
 *                 enum: [BUSINESS, FREELANCE]
 *               niveau:
 *                 type: string
 *                 enum: [DEBUTANT, INTERMEDIAIRE, AVANCE]
 *               dureeEstimee:
 *                 type: number
 *               image:
 *                 type: string
 *                 format: binary
 *               video:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Formation créée avec succès
 */
export class CreateFormationRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateFormationUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway  // Ajouté
  ) {}

  public static create(
    usecase: CreateFormationUseCase,
    refreshTokenGateway: RefreshTokenGateway  // Ajouté
  ): CreateFormationRoute {
    return new CreateFormationRoute(
      "/formations", 
      HttpMethod.POST, 
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    // Exécuter la factory authMiddleware avec le gateway
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
         const user = (req as any).user;
      
      // ✅ Lire les URLs directement du body (pas de fichiers)
      let imageUrl = req.body.imageUrl || req.body.image || null;
      let previewUrl = req.body.previewUrl || req.body.video || null;

      // ✅ Valider les URLs Cloudinary
      if (imageUrl) {
        imageUrl = await CloudinaryValidator.validateImage(imageUrl);
      }

      if (previewUrl) {
        previewUrl = await CloudinaryValidator.validateVideo(previewUrl);
      }

      const { titre, titreMg, description, descriptionMg, objectifs, volet, niveau, dureeEstimee } = req.body;

        const objectifsArray = Array.isArray(objectifs)
          ? objectifs
          : typeof objectifs === "string"
          ? objectifs.split(",").map((o: string) => o.trim())
          : [];

        if (!titre || titre.trim().length < 3) {
          res.status(400).json({ error: "Titre invalide (minimum 3 caractères)" });
          return;
        }

        if (!description || description.trim().length < 10) {
          res.status(400).json({ error: "Description invalide (minimum 10 caractères)" });
          return;
        }

        if (!volet || !niveau) {
          res.status(400).json({ error: "Volet ou niveau manquant" });
          return;
        }

        const duree = Number(dureeEstimee);
        const dureeValide =
          Number.isFinite(duree) &&
          duree >= FORMATION_DUREE_MIN &&
          duree <= 6000;

        const result = await this.usecase.execute({
          titre: titre.trim(),
          titreMg: titreMg?.trim() ?? null,
          description: description.trim(),
          descriptionMg: descriptionMg?.trim() ?? null,
          objectifs: objectifsArray,
          volet,
          niveau,
          dureeEstimee: dureeValide ? duree : FORMATION_DUREE_MIN,
          imageUrl,
          previewUrl,
          createurId: user.sub,
        });

        res.status(201).json(result);
      } catch (error: any) {
        console.error("CreateFormationRoute error:", error);
        res.status(500).json({
          error: error.message || "Erreur serveur",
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