// infrastructure/api/express/routes/formation/list.formation.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { ListSupportUsecase } from "../../../../../usecases/support_usecase/list.support.usecase.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";


/**
 * @openapi
 * /supports:
 *   get:
 *     summary: Liste des supports
 *     description: Retourne les supports avec pagination et filtres
 *     tags:
 *       - Supports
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
 *         name: type
 *         schema:
 *           type: string
 *           enum: [VIDEO, AUDIO, TEXT,PDF,SLIDES,EXERCICE]
 *
 *       - in: query
 *         name: accessLevel
 *         schema:
 *           type: string
 *           enum: [FREE, PREMIUM, VIP]
 *
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [BROUILLON, PUBLIE, ARCHIVE]
 * 
 *       - in: query
 *         name: coursId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filtrer par ID de module
 *         example: "550e8400-e29b-41d4-a716-446655440000"
 *
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt]
 *
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *
 *     responses:
 *       200:
 *         description: Liste des supports récupérée avec succès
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
 *
 *       403:
 *         description: Forbidden (RBAC / Volet mismatch)
 *
 *       500:
 *         description: Erreur serveur
 */
export class ListSupportRoute implements Route {

    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: ListSupportUsecase,
        private readonly refreshTokenGateway: RefreshTokenGateway
    ) {}

    public static create(usecase: ListSupportUsecase, refreshTokenGateway: RefreshTokenGateway) {
        return new ListSupportRoute(
            "/supports",
            HttpMethod.GET,
            usecase,
            refreshTokenGateway
        );
    }

    public getMiddlewares(): RequestHandler[] {
        return [
            authMiddleware(this.refreshTokenGateway)// tu peux enlever si public catalogue
        ];
    }

    public getHandler(): RequestHandler {

        const usecase = this.usecase;

        return async (req: Request, res: Response) => {
            try {

                const {
                    page,
                    limit,
                    search,
                    type,
                    accessLevel,
                    status,
                    coursId,
                    formationId,
                    includeContext,
                    sortBy,
                    sortOrder
                } = req.query;

                const filters: any = {};

                if (page) filters.page = Number(page);
                if (limit) filters.limit = Number(limit);
                if (search) filters.search = search.toString();
                if (type) filters.type = type;
                if (accessLevel) filters.accessLevel = accessLevel;
                if (status) filters.status = status;
                if(coursId) filters.coursId = coursId;
                if (formationId) filters.formationId = formationId;
                if (includeContext === "true" || includeContext === "1") filters.includeContext = true;
                if (sortBy) filters.sortBy = sortBy;
                if (sortOrder) filters.sortOrder = sortOrder;

                const result = await usecase.execute(filters);

                return res.status(200).json(result);

            } catch (error: any) {
                return res.status(500).json({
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