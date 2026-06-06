import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

import { LogoutUsecase } from "../../../../../usecases/auth_usecase/logout.usecase.js";
import { HttpMethod, type Route } from "../route.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout user
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 */
export class LogoutRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: LogoutUsecase
    ) {}

    public static create(refreshTokenGateway: RefreshTokenGateway): LogoutRoute {
        const usecase = LogoutUsecase.create(refreshTokenGateway);
        return new LogoutRoute("/auth/logout", HttpMethod.POST, usecase);
    }

    public getHandler() {
        return async (request: Request, response: Response): Promise<void> => {
            try {
                const refreshToken = request.cookies.refreshToken;
                const revokeAll = request.body.revokeAll === true;

                await this.usecase.execute(refreshToken, revokeAll);

                // Options de nettoyage cohérentes avec les autres routes
                const isCrossOrigin = process.env.FRONTEND_URL !== undefined;
                const cookieOptions = {
                    httpOnly: true,
                    secure: true,
                    sameSite: (isCrossOrigin ? "none" : "strict") as "none" | "strict",
                    domain: process.env.COOKIE_DOMAIN || undefined,
                };

                response.clearCookie('accessToken', cookieOptions);
                response.clearCookie('refreshToken', cookieOptions);

                // Headers CORS
                response.header('Access-Control-Allow-Credentials', 'true');
                response.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');

                response.status(200).json({ message: "Logout successful" });
            } catch (error: any) {
                response.status(500).json({ error: error.message });
            }
        };
    }

    public getPath(): string { return this.path; }
    public getMethod(): HttpMethod { return this.method; }
}