// src/infrastructure/api/express/routes/formation/list.user.formation.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListUserFormationsUseCase } from "../../../../../usecases/formation_usecase/list.user.formation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";

/**
 * @openapi
 * /formations/my:
 *   get:
 *     summary: Liste des formations créées par l'utilisateur connecté
 *     description: Retourne les formations de l'utilisateur avec pagination et filtres
 *     tags:
 *       - Formation
 *
 *     security:
 *       - cookieAuth: []
 *
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         example: 1
 *
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         example: 12
 *
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         example: node js
 *
 *       - in: query
 *         name: volet
 *         schema:
 *           type: string
 *           enum: [BUSINESS, FREELANCE]
 *
 *       - in: query
 *         name: niveau
 *         schema:
 *           type: string
 *           enum: [DEBUTANT, INTERMEDIAIRE, AVANCE]
 *
 *       - in: query
 *         name: statut
 *         schema:
 *           type: string
 *           enum: [BROUILLON, EN_REVUE, PUBLIE, ARCHIVE, EN_MAINTENANCE, RECTIFIE]
 *
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, titre, volet, niveau, statut, dureeEstimee]
 *
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *
 *     responses:
 *       200:
 *         description: Liste des formations récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Erreur serveur
 */
export class ListUserFormationsRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: ListUserFormationsUseCase,
        private readonly refreshTokenGateway: RefreshTokenGateway
    ) {}

    public static create(
        usecase: ListUserFormationsUseCase,
        refreshTokenGateway: RefreshTokenGateway
    ) {
        return new ListUserFormationsRoute(
            "/formations/my",
            HttpMethod.GET,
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
        const usecase = this.usecase;

        return async (req: Request, res: Response) => {
            try {
                const userId = (req as any).user?.sub;

                // Validation de l'utilisateur
                if (!userId) {
                    return res.status(401).json({
                        success: false,
                        error: "Utilisateur non authentifié"
                    });
                }

                const {
                    page,
                    limit,
                    search,
                    volet,
                    niveau,
                    statut,
                    sortBy,
                    sortOrder
                } = req.query;

                const filters: any = {};

                if (page) filters.page = Number(page);
                if (limit) filters.limit = Number(limit);
                if (search) filters.search = search.toString();
                if (volet) filters.volet = volet;
                if (niveau) filters.niveau = niveau;
                if (statut) filters.statut = statut;
                if (sortBy) filters.sortBy = sortBy;
                if (sortOrder) filters.sortOrder = sortOrder;

                const result = await usecase.execute(userId, filters);

                return res.status(200).json({
                    ...result,
                    data: result.data.map((formation) => formation.toPublic()),
                });
            } catch (error: any) {
                console.error("ListUserFormationsRoute error:", error);
                return res.status(500).json({
                    success: false,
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