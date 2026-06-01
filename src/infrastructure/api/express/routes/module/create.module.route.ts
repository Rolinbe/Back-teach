// infrastructure/api/express/routes/module/create.module.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { CreateModuleUseCase } from "../../../../../usecases/module_usecase/create_module_usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { upload } from "../../../../storage/multi.config.js";
import { MediaValidator } from "../../../../media/media.service.js";
import { CloudinaryValidator } from "../../../../media/cloudinary.validator.js";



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
   *                  type: string
   *                  exemple: "https://res.cloudinary.com/.../image.jpg"
   *               tuto:
   *                 type: string
   *                 exemple: "https://res.cloudinary.com/.../video.mp4"
   * 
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
   */

export class CreateModuleRoute implements Route {

  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateModuleUseCase
  ) {}

  public static create(usecase: CreateModuleUseCase) {
    return new CreateModuleRoute(
      "/modules",
      HttpMethod.POST,
      usecase
    );
  }
    public getMiddlewares() {
        return [
            authMiddleware,
            rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR"]),

          
        ];
    }
public getHandler(): RequestHandler {

  return async (req: Request, res: Response) => {

    try {

      const files = req.files as any;

      const imageRaw =
        files?.image?.[0]?.path ?? req.body.image ?? null;

      const tutoRaw =
        files?.tuto?.[0]?.path ?? req.body.tuto ?? null;

      // ⚠️ IMPORTANT: await obligatoire (sinon Promise<void>)
      const image = await CloudinaryValidator.validateImage(imageRaw);
      const tuto = await CloudinaryValidator.validateVideo(tutoRaw);

      if (!image || !tuto) {
        res.status(400).json({
          error: "Image et vidéo obligatoires"
        });
        return;
      }

      const result = await this.usecase.execute({

        formationId: req.body.formationId,
        titre: req.body.titre,
        description: req.body.description,
        ordre: Number(req.body.ordre),
        duree: Number(req.body.duree),

        prerequisIds: req.body.prerequisIds
          ? JSON.parse(req.body.prerequisIds)
          : [],

        estGratuit: req.body.estGratuit === "true",

        image,
        tuto
      });

      return res.status(201).json({
        success: true,
        data: result.toPublic()
      });

    } catch (error: any) {

      return res.status(400).json({
        success: false,
        message: error.message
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