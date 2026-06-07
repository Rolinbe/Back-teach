import type { Request, Response } from "express";

import { LogoutUsecase } from "../../../../../usecases/auth_usecase/logout.usecase.js";
import { HttpMethod, type Route } from "../route.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout user
 *     tags:
 *       - Auth
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               revokeAll:
 *                 type: boolean
 *                 description: Si true, déconnecte de tous les appareils
 *                 default: false
 *     responses:
 *       200:
 *         description: Logout successful
 *       401:
 *         description: No refresh token provided
 *       500:
 *         description: Server error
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
                
                if (!refreshToken) {
                    response.status(401).json({ 
                        error: "No refresh token provided",
                        message: "Vous n'êtes pas connecté"
                    });
                    return;
                }
                
                const revokeAll = request.body.revokeAll === true;

                await this.usecase.execute(refreshToken, revokeAll);

                const isCrossOrigin = process.env.FRONTEND_URL !== undefined;
                const cookieOptions = {
                    httpOnly: true,
                    secure: true,
                    sameSite: (isCrossOrigin ? "none" : "strict") as "none" | "strict",
                    domain: process.env.COOKIE_DOMAIN || undefined,
                };

                response.clearCookie('accessToken', cookieOptions);
                response.clearCookie('refreshToken', cookieOptions);

                response.header('Access-Control-Allow-Credentials', 'true');
                response.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');

                response.status(200).json({ 
                    success: true,
                    message: revokeAll 
                        ? "Déconnexion de tous les appareils réussie" 
                        : "Déconnexion réussie"
                });
            } catch (error: any) {
                console.error("Logout error:", error);
                response.status(500).json({ 
                    error: error.message || "Erreur lors de la déconnexion" 
                });
            }
        };
    }

    public getPath(): string { return this.path; }
    public getMethod(): HttpMethod { return this.method; }
}