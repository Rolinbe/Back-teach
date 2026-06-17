// src/infrastructure/api/express/routes/auth/refresh.route.ts
import type { Request, Response } from "express";
import { RefreshUsecase } from "../../../../../usecases/auth_usecase/refresh.usecase.js";
import { HttpMethod, type Route } from "../route.js";
import type { JwtGateway } from "../../../../../domain/gateways/jwt.gateway.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags:
 *       - Auth
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Refresh token (optional, can be sent via cookie)
 *     responses:
 *       200:
 *         description: Token refreshed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 accessToken:
 *                   type: string
 *                 refreshToken:
 *                   type: string
 *       401:
 *         description: Invalid refresh token
 */
export class RefreshRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: RefreshUsecase
    ) {}

    public static create(
        jwtGateway: JwtGateway,
        refreshTokenGateway: RefreshTokenGateway
    ): RefreshRoute {
        const usecase = RefreshUsecase.create(jwtGateway, refreshTokenGateway);
        return new RefreshRoute("/auth/refresh", HttpMethod.POST, usecase);
    }

    public getMiddlewares() {
        return [];
    }

    public getHandler() {
        return async (request: Request, response: Response): Promise<void> => {
            try {
                // Support à la fois cookie et body (pour Swagger)
                let refreshToken = request.cookies?.refreshToken;
                
                if (!refreshToken && request.body.refreshToken) {
                    refreshToken = request.body.refreshToken;
                }
                
                if (!refreshToken) {
                    response.status(401).json({ 
                        success: false,
                        error: "No refresh token provided",
                        hint: "Please provide refreshToken in cookies or request body"
                    });
                    return;
                }

                const output = await this.usecase.execute(refreshToken);

                // ✅ CORRECTION : Configuration cohérente avec login
                const isProduction = process.env.NODE_ENV === 'production';
                const isDevelopment = process.env.NODE_ENV === 'development';
                
                // ✅ En développement, utiliser 'lax' pour éviter les problèmes
                const sameSiteValue = isProduction ? 'strict' : 'lax';
                
                // ✅ Access Token (15min)
                response.cookie("accessToken", output.accessToken, {
                    httpOnly: true,
                    secure: isProduction, // ✅ false en dev, true en prod
                    sameSite: sameSiteValue as "strict" | "lax",
                    maxAge: 15 * 60 * 1000,
                    path: '/',
                    domain: isProduction ? process.env.COOKIE_DOMAIN : undefined,
                });

                // ✅ Refresh Token (7 jours)
                response.cookie("refreshToken", output.refreshToken, {
                    httpOnly: true,
                    secure: isProduction,
                    sameSite: sameSiteValue as "strict" | "lax",
                    maxAge: 7 * 24 * 60 * 60 * 1000,
                    path: '/',
                    domain: isProduction ? process.env.COOKIE_DOMAIN : undefined,
                });

                response.header('Access-Control-Allow-Credentials', 'true');
                if (process.env.FRONTEND_URL) {
                    response.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL);
                }
                
                // Pour Swagger : retourner les nouveaux tokens
                response.status(200).json({ 
                    success: true,
                    message: "Tokens refreshed successfully",
                    data: {
                        accessToken: output.accessToken,
                        refreshToken: output.refreshToken
                    }
                });
            } catch (error: any) {
                console.error("❌ Refresh error:", error);
                response.status(401).json({ 
                    success: false,
                    error: error.message || "Refresh failed" 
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