// src/interfaces/http/routes/cours/list.cours.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListCoursUseCase } from "../../../../../usecases/cours_usecase/list.cours.usecase.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /cours:
 *   get:
 *     summary: Liste des cours avec pagination et filtres
 *     tags:
 *       - Cours
 *
 *     security:
 *       - cookieAuth: []
 *
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Numéro de la page
 *
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Nombre d'éléments par page
 *
 *       - in: query
 *         name: moduleId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filtrer par ID de module
 *         example: "550e8400-e29b-41d4-a716-446655440000"
 *
 *       - in: query
 *         name: typeCours
 *         schema:
 *           type: string
 *           enum: [THEORIQUE, PRATIQUE, QUIZ, PROJET]
 *         description: Filtrer par type de cours
 *
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Rechercher par titre ou description
 *         example: "Node.js"
 *
 *       - in: query
 *         name: estGratuit
 *         schema:
 *           type: boolean
 *         description: Filtrer les cours gratuits
 *
 *       - in: query
 *         name: estDebloque
 *         schema:
 *           type: boolean
 *         description: Filtrer les cours débloqués
 *
 *       - in: query
 *         name: onlyFree
 *         schema:
 *           type: boolean
 *         description: Afficher uniquement les cours gratuits (sans authentification)
 *
 *     responses:
 *       200:
 *         description: Liste des cours récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 cours:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       moduleId:
 *                         type: string
 *                         format: uuid
 *                       titre:
 *                         type: string
 *                       description:
 *                         type: string
 *                         nullable: true
 *                       ordre:
 *                         type: integer
 *                       dureeMinutes:
 *                         type: integer
 *                       typeCours:
 *                         type: string
 *                         enum: [THEORIQUE, PRATIQUE, QUIZ, PROJET]
 *                       resume:
 *                         type: string
 *                         nullable: true
 *                       estGratuit:
 *                         type: boolean
 *                       estDebloque:
 *                         type: boolean
 *                       vueCount:
 *                         type: integer
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     hasNextPage:
 *                       type: boolean
 *                     hasPrevPage:
 *                       type: boolean
 *
 *       400:
 *         description: Paramètres de requête invalides
 *
 *       500:
 *         description: Erreur serveur
 */
export class ListCoursRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListCoursUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: ListCoursUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new ListCoursRoute("/cours", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  // ─────────────────────────────
  // MIDDLEWARES
  // ─────────────────────────────
  public getMiddlewares(): RequestHandler[] {
    // Pour la liste publique (cours gratuits), on utilise un middleware optionnel
    // qui n'exige pas d'authentification mais permet de récupérer l'utilisateur si connecté
    return [authMiddleware(this.refreshTokenGateway)];
  }

  // ─────────────────────────────
  // HANDLER
  // ─────────────────────────────
  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        // Extraction des paramètres de requête
        const {
          page,
          limit,
          moduleId,
          typeCours,
          search,
          estGratuit,
          estDebloque,
          onlyFree,
        } = req.query;

        // ─────────────────────────────────────────
        // CAS SPÉCIAL : Récupération de tous les cours d'un module
        // ─────────────────────────────────────────
        if (moduleId && typeof moduleId === "string") {
          const cours = await this.usecase.findByModuleId(moduleId);

          res.status(200).json({
            success: true,
            moduleId,
            total: cours.length,
            cours,
          });
          return;
        }

        // ─────────────────────────────────────────
        // CAS : Filtre onlyFree (pas d'authentification requise)
        // ─────────────────────────────────────────
        if (onlyFree === "true" || onlyFree === "1") {
          const cours = await this.usecase.findFreeCours();

          res.status(200).json({
            success: true,
            filter: "free",
            total: cours.length,
            cours,
          });
          return;
        }

        // ─────────────────────────────────────────
        // VALIDATION DES PARAMÈTRES
        // ─────────────────────────────────────────

        let pageNum = 1;
        let limitNum = 20;

        if (page) {
          pageNum = parseInt(page as string, 10);
          if (isNaN(pageNum) || pageNum < 1) {
            res.status(400).json({ error: "Le paramètre 'page' doit être un nombre >= 1" });
            return;
          }
        }

        if (limit) {
          limitNum = parseInt(limit as string, 10);
          if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
            res.status(400).json({ error: "Le paramètre 'limit' doit être un nombre entre 1 et 100" });
            return;
          }
        }

        // Validation du typeCours si fourni
        const validTypes = ["THEORIQUE", "PRATIQUE", "QUIZ", "PROJET"];
        let typeCoursValue: string | undefined;
        if (typeCours && typeof typeCours === "string") {
          if (!validTypes.includes(typeCours)) {
            res.status(400).json({
              error: `Type de cours invalide. Valeurs acceptées: ${validTypes.join(", ")}`,
            });
            return;
          }
          typeCoursValue = typeCours;
        }

        // Conversion des booléens
        let estGratuitValue: boolean | undefined;
        if (estGratuit !== undefined) {
          estGratuitValue = estGratuit === "true" || estGratuit === "1";
        }

        let estDebloqueValue: boolean | undefined;
        if (estDebloque !== undefined) {
          estDebloqueValue = estDebloque === "true" || estDebloque === "1";
        }

        // ─────────────────────────────────────────
        // EXÉCUTION DE L'USECASE
        // ─────────────────────────────────────────

        // ✅ Après (corrigé)
const filters: {
  page: number;
  limit: number;
  moduleId?: string;
  typeCours?: string;
  search?: string;
  estGratuit?: boolean;
  estDebloque?: boolean;
} = {
  page: pageNum,
  limit: limitNum,
};

// Ajout conditionnel (seulement si la valeur existe)
if (moduleId && typeof moduleId === "string") {
  filters.moduleId = moduleId;
}

if (typeCoursValue) {
  filters.typeCours = typeCoursValue;
}

// ... etc

const result = await this.usecase.execute(filters);
        // ─────────────────────────────────────────
        // RÉPONSE
        // ─────────────────────────────────────────

        res.status(200).json({
          success: true,
          cours: result.cours,
          pagination: result.pagination,
        });
      } catch (error: any) {
        console.error("ListCoursRoute error:", error);

        // Erreur de validation
        if (
          error.message?.includes("invalide") ||
          error.message?.includes("requis")
        ) {
          res.status(400).json({ error: error.message });
          return;
        }

        // Erreur serveur par défaut
        res.status(500).json({
          error: error.message || "Erreur serveur lors de la récupération des cours",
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
// ROUTE SPÉCIFIQUE : Récupération par module
// ─────────────────────────────────────────
