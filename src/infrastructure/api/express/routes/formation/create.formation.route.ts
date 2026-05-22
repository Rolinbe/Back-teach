import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";


import { CreateFormationUseCase } from "../../../../../usecases/formaation_usecase/create.formation.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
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
 *                 enum: [BUSINESS, ENTREPRENEURIAT]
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
 *                 nullable: true
 *
 *               previewUrl:
 *                 type: string
 *                 nullable: true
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
    // MIDDLEWARES (AUTH + RBAC)
    // ─────────────────────────────
    public getMiddlewares() {
        return [
            authMiddleware,

            rbacMiddleware([
                "ADMIN",
                "PEDAGOGIQUE",
                "FORMATEUR"
            ])
        ];
    }

    // ─────────────────────────────
    // HANDLER
    // ─────────────────────────────
    public getHandler(): RequestHandler {

        const usecase = this.usecase;

        return async (req: Request, res: Response): Promise<void> => {

            try {

                const user = req.user;

                const {
                    titre,
                    description,
                    objectifs,
                    volet,
                    niveau,
                    dureeEstimee,
                    imageUrl,
                    previewUrl
                } = req.body;

                const result = await usecase.execute({
                    titre,
                    description,
                    objectifs,
                    volet,
                    niveau,
                    dureeEstimee,
                    imageUrl,
                    previewUrl,
                    createurId: user.sub
                });

                res.status(201).json(result);

            } catch (error: any) {

                res.status(400).json({
                    error: error.message
                });
            }
        };
    }

    // ─────────────────────────────
    // PATH
    // ─────────────────────────────
    public getPath(): string {
        return this.path;
    }

    // ─────────────────────────────
    // METHOD
    // ─────────────────────────────
    public getMethod(): HttpMethod {
        return this.method;
    }
}