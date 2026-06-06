// src/infrastructure/api/express/routes/user/profil.route.ts
import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { GetProfileUsecase } from "../../../../../usecases/user_usecase/profile.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /user/me:
 *   get:
 *     summary: Get current user profile
 *     tags:
 *       - User
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: User profile returned
 *       401:
 *         description: Unauthorized
 */
export class ProfileRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: GetProfileUsecase,
        private readonly refreshTokenGateway: RefreshTokenGateway  // Seulement refreshTokenGateway
    ) {}

    public static create(
        usecase: GetProfileUsecase,
        refreshTokenGateway: RefreshTokenGateway  // Seulement refreshTokenGateway
    ): ProfileRoute {
        return new ProfileRoute(
            "/user/me", 
            HttpMethod.GET, 
            usecase,
            refreshTokenGateway
        );
    }
    
    public getMiddlewares(): RequestHandler[] {
        // authMiddleware prend 1 argument (refreshTokenGateway)
        return [authMiddleware(this.refreshTokenGateway)];
    }

    public getHandler(): RequestHandler {
        const usecase = this.usecase;

        return async (req: Request, res: Response): Promise<void> => {
            try {
                const user = (req as any).user;

                if (!user?.sub) {
                    res.status(401).json({ error: "Unauthorized" });
                    return;
                }

                const profile = await usecase.execute(user.sub);

                res.status(200).json(profile);
            } catch (error: any) {
                res.status(400).json({
                    error: error.message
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