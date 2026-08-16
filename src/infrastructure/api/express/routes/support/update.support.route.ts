// src/infrastructure/api/express/routes/support/update.support.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { UpdateSupportUseCase } from "../../../../../usecases/support_usecase/update.support.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import { CloudinaryValidator } from "../../../../media/cloudinary.validator.js";

/**
 * @swagger
 * /supports/{id}:
 *   patch:
 *     summary: Met à jour partiellement un support
 *     tags:
 *       - Supports
 *
 *     security:
 *       - cookieAuth: []
 *
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID unique du support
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
 *                 minLength: 3
 *                 maxLength: 255
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *               ordre:
 *                 type: integer
 *                 minimum: 1
 *               accessLevel:
 *                 type: string
 *                 enum: [FREE, PREMIUM, VIP]
 *               status:
 *                 type: string
 *                 enum: [BROUILLON, PUBLIE, ARCHIVE]
 *               urlFichier:
 *                 type: string
 *                 description: URL du fichier sur Cloudinary
 *                 example: "https://res.cloudinary.com/.../fichier.pdf"
 *
 *     responses:
 *       200:
 *         description: Support mis à jour avec succès
 *       400:
 *         description: Erreur de validation
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 *       404:
 *         description: Support non trouvé
 *       500:
 *         description: Erreur serveur
 */
export class UpdateSupportRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdateSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: UpdateSupportUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): UpdateSupportRoute {
    return new UpdateSupportRoute(
      "/supports/:id",
      HttpMethod.PATCH,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR","MENTOR"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        let { titre, titreMg, description, descriptionMg, ordre, accessLevel, status, urlFichier } = req.body;

        // ─────────────────────────────────────────
        // VALIDATION DE L'ID
        // ─────────────────────────────────────────
        if (!id) {
          res.status(400).json({ 
            success: false,
            error: "L'ID du support est requis" 
          });
          return;
        }

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ 
            success: false,
            error: "L'ID du support doit être un UUID valide" 
          });
          return;
        }

        // ─────────────────────────────────────────
        // VALIDATION DE L'URL AVEC CLOUDINARY
        // ─────────────────────────────────────────
        if (urlFichier !== undefined) {
          if (!urlFichier || urlFichier.trim().length === 0) {
            res.status(400).json({ 
              success: false,
              error: "L'URL du fichier ne peut pas être vide" 
            });
            return;
          }

          try {
            // Valider l'URL via CloudinaryValidator
            // Récupérer le support existant pour connaître son type
            const existingSupport = await this.usecase.getSupportById(id);
            const supportType = existingSupport?.type || "PDF"; // Fallback
            
            const validatedUrl = await CloudinaryValidator.validateSupport(
              supportType,
              urlFichier,
              false  // Désactiver la vérification d'existence pour les updates
            );
            
            if (validatedUrl) {
              urlFichier = validatedUrl;
            }
          } catch (validationError) {
            res.status(400).json({ 
              success: false,
              error: `URL Cloudinary invalide: ${validationError instanceof Error ? validationError.message : "Format non supporté"}`
            });
            return;
          }
        }

        // ─────────────────────────────────────────
        // VALIDATION DES AUTRES CHAMPS
        // ─────────────────────────────────────────

        // Validation du titre
        if (titre !== undefined) {
          if (typeof titre !== "string") {
            res.status(400).json({ 
              success: false,
              error: "Le titre doit être une chaîne de caractères" 
            });
            return;
          }
          if (titre.trim().length < 3) {
            res.status(400).json({ 
              success: false,
              error: "Le titre doit contenir au moins 3 caractères" 
            });
            return;
          }
          if (titre.length > 255) {
            res.status(400).json({ 
              success: false,
              error: "Le titre ne peut pas dépasser 255 caractères" 
            });
            return;
          }
        }

        // Validation de l'ordre
        if (ordre !== undefined) {
          const ordreNum = Number(ordre);
          if (isNaN(ordreNum) || ordreNum <= 0) {
            res.status(400).json({ 
              success: false,
              error: "L'ordre doit être un nombre supérieur à 0" 
            });
            return;
          }
        }

        // Validation du niveau d'accès
        if (accessLevel !== undefined) {
          const validAccessLevels = ["FREE", "PREMIUM", "VIP"];
          if (!validAccessLevels.includes(accessLevel)) {
            res.status(400).json({
              success: false,
              error: `Niveau d'accès invalide. Valeurs acceptées: ${validAccessLevels.join(", ")}`,
            });
            return;
          }
        }

        // Validation du statut
        if (status !== undefined) {
          const validStatuses = ["BROUILLON", "PUBLIE", "ARCHIVE"];
          if (!validStatuses.includes(status)) {
            res.status(400).json({
              success: false,
              error: `Statut invalide. Valeurs acceptées: ${validStatuses.join(", ")}`,
            });
            return;
          }
        }

        // Validation de la description
        if (description !== undefined && description !== null && description.length > 2000) {
          res.status(400).json({ 
            success: false,
            error: "La description ne peut pas dépasser 2000 caractères" 
          });
          return;
        }

        // Vérification "au moins un champ"
        if (
          titre === undefined &&
          titreMg === undefined &&
          description === undefined &&
          descriptionMg === undefined &&
          ordre === undefined &&
          accessLevel === undefined &&
          status === undefined &&
          urlFichier === undefined
        ) {
          res.status(400).json({ 
            success: false,
            error: "Au moins un champ doit être fourni pour la mise à jour" 
          });
          return;
        }

        // ─────────────────────────────────────────
        // CONSTRUCTION DU DTO
        // ─────────────────────────────────────────
        const dto: {
          supportId: string;
          titre?: string;
          titreMg?: string | null;
          description?: string | null;
          descriptionMg?: string | null;
          ordre?: number;
          accessLevel?: string;
          status?: string;
          urlFichier?: string;
        } = {
          supportId: id,
        };

        if (titre !== undefined) dto.titre = titre.trim();
        if (titreMg !== undefined) dto.titreMg = titreMg?.trim() ?? null;
        if (description !== undefined) dto.description = description?.trim() ?? null;
        if (descriptionMg !== undefined) dto.descriptionMg = descriptionMg?.trim() ?? null;
        if (ordre !== undefined) dto.ordre = Number(ordre);
        if (accessLevel !== undefined) dto.accessLevel = accessLevel;
        if (status !== undefined) dto.status = status;
        if (urlFichier !== undefined) dto.urlFichier = urlFichier;

        // ─────────────────────────────────────────
        // EXÉCUTION DE L'USECASE
        // ─────────────────────────────────────────
        const result = await this.usecase.execute(dto);

        res.status(200).json({
          success: true,
          support: result,
        });
      } catch (error: any) {
        console.error("UpdateSupportRoute error:", error);

        if (
          error.message?.includes("doit contenir") ||
          error.message?.includes("doit être") ||
          error.message?.includes("supérieur") ||
          error.message?.includes("invalide") ||
          error.message?.includes("requis")
        ) {
          res.status(400).json({ 
            success: false,
            error: error.message 
          });
          return;
        }

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ 
            success: false,
            error: error.message 
          });
          return;
        }

        res.status(500).json({
          success: false,
          error: error.message || "Erreur serveur lors de la mise à jour du support",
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

// ─────────────────────────────────────────
// ROUTE : Publication d'un support
// ─────────────────────────────────────────

/**
 * @swagger
 * /supports/{id}/publish:
 *   post:
 *     summary: Publie un support
 *     tags:
 *       - Supports
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Support publié avec succès
 *       404:
 *         description: Support non trouvé
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 */
export class PublishSupportRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdateSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: UpdateSupportUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): PublishSupportRoute {
    return new PublishSupportRoute(
      "/supports/:id/publish",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR","MENTOR"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;

        if (!id) {
          res.status(400).json({ 
            success: false,
            error: "L'ID du support est requis" 
          });
          return;
        }

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ 
            success: false,
            error: "L'ID du support doit être un UUID valide" 
          });
          return;
        }

        const result = await this.usecase.publish(id);

        res.status(200).json({
          success: true,
          message: "Support publié avec succès",
          support: result,
        });
      } catch (error: any) {
        console.error("PublishSupportRoute error:", error);

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ 
            success: false,
            error: error.message 
          });
          return;
        }

        res.status(500).json({
          success: false,
          error: error.message || "Erreur serveur lors de la publication du support",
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

// ─────────────────────────────────────────
// ROUTE : Archivage d'un support
// ─────────────────────────────────────────

/**
 * @swagger
 * /supports/{id}/archive:
 *   post:
 *     summary: Archive un support
 *     tags:
 *       - Supports
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Support archivé avec succès
 *       404:
 *         description: Support non trouvé
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 */
export class ArchiveSupportRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdateSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: UpdateSupportUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ArchiveSupportRoute {
    return new ArchiveSupportRoute(
      "/supports/:id/archive",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR","MENTOR"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;

        if (!id) {
          res.status(400).json({ 
            success: false,
            error: "L'ID du support est requis" 
          });
          return;
        }

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ 
            success: false,
            error: "L'ID du support doit être un UUID valide" 
          });
          return;
        }

        const result = await this.usecase.archive(id);

        res.status(200).json({
          success: true,
          message: "Support archivé avec succès",
          support: result,
        });
      } catch (error: any) {
        console.error("ArchiveSupportRoute error:", error);

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ 
            success: false,
            error: error.message 
          });
          return;
        }

        res.status(500).json({
          success: false,
          error: error.message || "Erreur serveur lors de l'archivage du support",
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

// ─────────────────────────────────────────
// ROUTE : Restauration d'un support (ajoutée)
// ─────────────────────────────────────────

/**
 * @swagger
 * /supports/{id}/restore:
 *   post:
 *     summary: Restaure un support archivé
 *     tags:
 *       - Supports
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Support restauré avec succès
 *       404:
 *         description: Support non trouvé
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 */
export class RestoreSupportRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdateSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: UpdateSupportUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): RestoreSupportRoute {
    return new RestoreSupportRoute(
      "/supports/:id/restore",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR","MENTOR"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;

        if (!id) {
          res.status(400).json({ 
            success: false,
            error: "L'ID du support est requis" 
          });
          return;
        }

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ 
            success: false,
            error: "L'ID du support doit être un UUID valide" 
          });
          return;
        }

        const result = await this.usecase.restore(id);

        res.status(200).json({
          success: true,
          message: "Support restauré avec succès",
          support: result,
        });
      } catch (error: any) {
        console.error("RestoreSupportRoute error:", error);

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ 
            success: false,
            error: error.message 
          });
          return;
        }

        if (error.message?.includes("ne peut pas être restauré")) {
          res.status(400).json({ 
            success: false,
            error: error.message 
          });
          return;
        }

        res.status(500).json({
          success: false,
          error: error.message || "Erreur serveur lors de la restauration du support",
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