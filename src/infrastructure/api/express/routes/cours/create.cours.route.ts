// src/interfaces/http/routes/cours/create.cours.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CreateCoursUseCase } from "../../../../../usecases/cours_usecase/create.cours.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /cours:
 *   post:
 *     summary: Créer un nouveau cours dans un module
 *     tags:
 *       - Cours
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
 *               - ordre
 *               - dureeMinutes
 *               - typeCours
 *             properties:
 *               moduleId:
 *                 type: string
 *                 format: uuid
 *                 description: ID du module parent
 *                 example: "550e8400-e29b-41d4-a716-446655440000"
 *
 *               titre:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 255
 *                 description: Titre du cours
 *                 example: "Introduction à Node.js"
 *
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *                 description: Description détaillée du cours
 *                 example: "Découvrez les bases de Node.js et son écosystème"
 *
 *               ordre:
 *                 type: integer
 *                 minimum: 1
 *                 description: Ordre d'affichage dans le module
 *                 example: 1
 *
 *               dureeMinutes:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 180
 *                 description: Durée estimée en minutes (max 180min)
 *                 example: 15
 *
 *               typeCours:
 *                 type: string
 *                 enum: [THEORIQUE, PRATIQUE, QUIZ, PROJET]
 *                 description: |
 *                   Type de cours :
 *                   - THEORIQUE : Cours théorique (nécessite support VIDEO/PDF/TEXTE)
 *                   - PRATIQUE : Cours pratique (nécessite support VIDEO + PDF)
 *                   - QUIZ : Évaluation (support généré automatiquement)
 *                   - PROJET : Projet à rendre (nécessite support PDF)
 *                 example: "THEORIQUE"
 *
 *               resume:
 *                 type: string
 *                 maxLength: 500
 *                 description: Résumé court du cours (visible dans la liste)
 *                 example: "Apprenez les fondamentaux de Node.js"
 *
 *               estGratuit:
 *                 type: boolean
 *                 default: false
 *                 description: Accessible gratuitement sans abonnement
 *                 example: true
 *
 *     responses:
 *       201:
 *         description: Cours créé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 moduleId:
 *                   type: string
 *                   format: uuid
 *                 titre:
 *                   type: string
 *                 description:
 *                   type: string
 *                   nullable: true
 *                 ordre:
 *                   type: integer
 *                 dureeMinutes:
 *                   type: integer
 *                 typeCours:
 *                   type: string
 *                   enum: [THEORIQUE, PRATIQUE, QUIZ, PROJET]
 *                 resume:
 *                   type: string
 *                   nullable: true
 *                 estGratuit:
 *                   type: boolean
 *                 estDebloque:
 *                   type: boolean
 *                 vueCount:
 *                   type: integer
 *                 supportId:
 *                   type: string
 *                   nullable: true
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *
 *       400:
 *         description: Erreur de validation des données
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Le titre du cours doit contenir au moins 3 caractères"
 *
 *       401:
 *         description: Non authentifié
 *
 *       403:
 *         description: Accès non autorisé (rôle ADMIN/PEDAGOGIQUE/FORMATEUR requis)
 *
 *       404:
 *         description: Module parent non trouvé
 *
 *       409:
 *         description: Conflit - Un cours avec le même ordre existe déjà
 *
 *       500:
 *         description: Erreur serveur
 */
export class CreateCoursRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateCoursUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: CreateCoursUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new CreateCoursRoute("/cours", HttpMethod.POST, usecase,refreshTokenGateway);
  }

  // ─────────────────────────────
  // MIDDLEWARES
  // ─────────────────────────────
  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR"]),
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
          moduleId,
          titre,
          titreMg,
          description,
          descriptionMg,
          ordre,
          dureeMinutes,
          typeCours,
          resume,
          resumeMg,
          estGratuit,
        } = req.body;

        // ─────────────────────────────────────────
        // VALIDATIONS SYNTACTIQUES
        // ─────────────────────────────────────────

        // RG-TC-001 : Titre requis
        if (!titre || typeof titre !== "string") {
          res.status(400).json({ error: "Le titre est requis" });
          return;
        }

        // RG-TC-001 : Titre minimum 3 caractères
        if (titre.trim().length < 3) {
          res.status(400).json({ error: "Le titre doit contenir au moins 3 caractères" });
          return;
        }

        // RG-TC-001 : Titre maximum 255 caractères
        if (titre.length > 255) {
          res.status(400).json({ error: "Le titre ne peut pas dépasser 255 caractères" });
          return;
        }

        // Module ID requis
        if (!moduleId || typeof moduleId !== "string") {
          res.status(400).json({ error: "L'ID du module est requis" });
          return;
        }

        // RG-HIER-005 : Ordre requis et valide
        if (ordre === undefined || ordre === null) {
          res.status(400).json({ error: "L'ordre du cours est requis" });
          return;
        }

        const ordreNum = Number(ordre);
        if (isNaN(ordreNum) || ordreNum < 1) {
          res.status(400).json({ error: "L'ordre doit être un nombre supérieur ou égal à 1" });
          return;
        }

        // RG-TC-002 : Durée requise et valide
        if (dureeMinutes === undefined || dureeMinutes === null) {
          res.status(400).json({ error: "La durée du cours est requise" });
          return;
        }

        const dureeNum = Number(dureeMinutes);
        if (isNaN(dureeNum) || dureeNum <= 0) {
          res.status(400).json({ error: "La durée doit être un nombre supérieur à 0" });
          return;
        }

        // RG-TC-003 : Durée maximale 180 minutes (3 heures)
        if (dureeNum > 180) {
          res.status(400).json({ error: "La durée ne peut pas dépasser 180 minutes (3 heures)" });
          return;
        }

        // RG-TC-004 : Type de cours valide
        const validTypes = ["THEORIQUE", "PRATIQUE", "QUIZ", "PROJET"];
        if (!typeCours || !validTypes.includes(typeCours)) {
          res.status(400).json({
            error: `Type de cours invalide. Valeurs acceptées: ${validTypes.join(", ")}`,
          });
          return;
        }

        // Description optionnelle : max 2000 caractères
        if (description && description.length > 2000) {
          res.status(400).json({ error: "La description ne peut pas dépasser 2000 caractères" });
          return;
        }

        // Resume optionnel : max 500 caractères
        if (resume && resume.length > 500) {
          res.status(400).json({ error: "Le résumé ne peut pas dépasser 500 caractères" });
          return;
        }

        // ─────────────────────────────────────────
        // EXÉCUTION DE L'USECASE
        // ─────────────────────────────────────────

        const result = await this.usecase.execute({
          moduleId,
          titre: titre.trim(),
          titreMg: titreMg?.trim() ?? null,
          description: description?.trim() ?? null,
          descriptionMg: descriptionMg?.trim() ?? null,
          ordre: ordreNum,
          dureeMinutes: dureeNum,
          typeCours,
          resume: resume?.trim() ?? null,
          resumeMg: resumeMg?.trim() ?? null,
          estGratuit: estGratuit === true || estGratuit === "true",
          createurId: user.sub,
        });

        res.status(201).json(result);
      } catch (error: any) {
        // ─────────────────────────────────────────
        // GESTION DES ERREURS MÉTIER
        // ─────────────────────────────────────────

        // Erreur de module non trouvé
        if (error.message?.includes("Module") && error.message?.includes("trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }

        // Erreur de conflit (ordre déjà existant)
        if (error.message?.includes("existe déjà") || error.message?.includes("ordre")) {
          res.status(409).json({ error: error.message });
          return;
        }

        // Erreur de validation (durée, titre, etc.)
        if (
          error.message?.includes("doit contenir") ||
          error.message?.includes("doit être") ||
          error.message?.includes("invalide")
        ) {
          res.status(400).json({ error: error.message });
          return;
        }

        // Erreur de permission
        if (error.message?.includes("non autorisé") || error.message?.includes("droits")) {
          res.status(403).json({ error: error.message });
          return;
        }

        // Erreur serveur par défaut
        console.error("CreateCoursRoute error:", error);
        res.status(500).json({
          error: error.message || "Erreur serveur lors de la création du cours",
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