// src/infrastructure/api/express/routes/user/admin.route.ts
import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";

import type { UserRepositoryPrisma } from "../../../../repositories/user.repository.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Get all users (admin only)
 *     tags:
 *       - Admin
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *       403:
 *         description: Forbidden
 */
export class AdminRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly userRepository: UserRepositoryPrisma,
        private readonly refreshTokenGateway: RefreshTokenGateway
    ) {}

    public static create(
        userRepository: UserRepositoryPrisma,
        refreshTokenGateway: RefreshTokenGateway
    ): AdminRoute {
        return new AdminRoute(
            "/admin/users",
            HttpMethod.GET,
            userRepository,
            refreshTokenGateway
        );
    }

    public getMiddlewares(): RequestHandler[] {
        // Exécuter les factories pour obtenir les vrais middlewares
        return [
            authMiddleware(this.refreshTokenGateway),
            rbacMiddleware(["ADMIN"])
        ];
    }

    public getHandler(): RequestHandler {
        const userRepository = this.userRepository;

        return async (req: Request, res: Response): Promise<void> => {
            try {
                const result = await userRepository.findAll();

                res.status(200).json({
                    success: true,
                    data: {
                        users: result.users.map((user) => user.toPublic()),
                        total: result.total,
                        page: result.page,
                        limit: result.limit,
                        totalPages: result.totalPages,
                    },
                });
            } catch (error: any) {
                console.error('AdminRoute error:', error);
                res.status(500).json({ success: false, error: error.message });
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