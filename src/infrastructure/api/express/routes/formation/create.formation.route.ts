import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";


import { CreateFormationUseCase } from "../../../../../usecases/formaation_usecase/create.formation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { UploadService } from "../../../../media/upload.service.js";
import { upload } from "../../../../storage/multi.config.js";

import { Volet, FormationNiveau } from "../../../../../shared/constant.js";
import { VoletValues, FormationNiveauValues } from "../../../../../shared/runtime.js";

/**
 * @swagger
 * /formations:
 *   post:
 *     summary: Create a new formation
 *     tags:
 *       - Formation
 *
 *     security:
 *       - cookieAuth: []
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *         
 *           schema:
 *             type: object
 *             required:
 *               - titre
 *               - description
 *               - objectifs
 *               - volet
 *               - niveau
 *               - dureeEstimee
 *             properties:
 *               titre:
 *                 type: string
 *                 example: "Apprendre Node.js"
 *
 *               description:
 *                 type: string
 *                 example: "Formation complète sur Node.js"
 *
 *               objectifs:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Comprendre Node", "Créer API REST"]
 *
 *               volet:
 *                 type: string
<<<<<<< HEAD
 *                 enum: [BUSINESS, FREELANCE]
=======
 *                 enum: [BUSINESS, ENTREPRENEURIAT]
>>>>>>> 2b1e1d9d1ada6c3d5f84d44ad82c7b0ceabfe4a8
 *                 example: BUSINESS
 *
 *               niveau:
 *                 type: string
 *                 enum: [DEBUTANT, INTERMEDIAIRE, AVANCE]
 *                 example: DEBUTANT
 *
 *               dureeEstimee:
 *                 type: number
 *                 example: 120
 *
 *               imageUrl:
 *                 type: string
<<<<<<< HEAD
 *                 example: "https://res.cloudinary.com/.../image.jpg"
 *
 *               previewUrl:
 *                 type: string
 *                 example: "https://res.cloudinary.com/.../video.mp4"
=======
 *                 nullable: true
 *
 *               previewUrl:
 *                 type: string
 *                 nullable: true
>>>>>>> 2b1e1d9d1ada6c3d5f84d44ad82c7b0ceabfe4a8
 *
 *     responses:
 *       201:
 *         description: Formation created successfully
 *
 *       400:
 *         description: Validation error
 *
 *       401:
 *         description: Unauthorized
 *
 *       403:
 *         description: Forbidden (RBAC / Volet mismatch)
 */
export class CreateFormationRoute implements Route {

    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: CreateFormationUseCase
    ) {}

    public static create(usecase: CreateFormationUseCase) {
        return new CreateFormationRoute(
            "/formations",
            HttpMethod.POST,
            usecase
        );
    }

    // ─────────────────────────────
    // MIDDLEWARES
    // ─────────────────────────────
    public getMiddlewares() {
        return [
            authMiddleware,
            rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR"]),

            // ⚠️ IMPORTANT: field names MUST match frontend/swagger
            upload.fields([
                { name: "imageUrl", maxCount: 1 },
                { name: "previewUrl", maxCount: 1 }
            ])
        ];
    }

    // ─────────────────────────────
    // HANDLER
    // ─────────────────────────────
   public getHandler(): RequestHandler {
  return async (req: Request, res: Response): Promise<void> => {
    try {

      const user = req.user as any;

      const {
        titre,
        description,
        objectifs,
        volet,
        niveau,
        dureeEstimee,
        imageUrl,
        previewUrl,
      } = req.body;

      const objectifsArray =
        Array.isArray(objectifs)
          ? objectifs
          : typeof objectifs === "string"
          ? objectifs.split(",").map(o => o.trim())
          : [];

      if (!titre || titre.trim().length < 3) {
        res.status(400).json({ error: "Titre invalide" });
        return;
      }

      if (!description || description.trim().length < 10) {
        res.status(400).json({ error: "Description invalide" });
        return;
      }

      if (!volet || !niveau) {
        res.status(400).json({ error: "Volet ou niveau manquant" });
        return;
      }

      if (!imageUrl || !previewUrl) {
        res.status(400).json({
          error: "Image et vidéo obligatoires"
        });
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

      res.status(500).json({
        error: error.message || "Erreur serveur"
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
