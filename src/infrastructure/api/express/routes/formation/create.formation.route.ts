// src/interfaces/http/routes/formation/create.formation.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CreateFormationUseCase } from "../../../../../usecases/formaation_usecase/create.formation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { CloudinaryValidator } from "../../../../media/cloudinary.validator.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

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
 *         multipart/form-data:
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
        const files = req.files as any;

        const imageFile = files?.image?.[0];
        const videoFile = files?.video?.[0];

        let imageUrl: string | null = null;
        let previewUrl: string | null = null;

        if (imageFile?.path) {
          imageUrl = await CloudinaryValidator.validateImage(imageFile.path);
        }

        if (videoFile?.path) {
          previewUrl = await CloudinaryValidator.validateVideo(videoFile.path);
        }

        const { titre, description, objectifs, volet, niveau, dureeEstimee } = req.body;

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

        const result = await this.usecase.execute({
          titre: titre.trim(),
          description: description.trim(),
          objectifs: objectifsArray,
          volet,
          niveau,
          dureeEstimee: Number(dureeEstimee),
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