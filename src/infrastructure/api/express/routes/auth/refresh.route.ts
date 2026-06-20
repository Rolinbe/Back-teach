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
                // ✅ Récupérer le refresh token de MULTIPLES sources
                let refreshToken = request.cookies?.refreshToken;
                
                // ✅ 1. Vérifier dans le body (PRINCIPAL)
                if (!refreshToken && request.body?.refreshToken) {
                    refreshToken = request.body.refreshToken;
                    console.log('🔑 [Refresh] Token récupéré depuis le body');
                }
                
                // ✅ 2. Vérifier dans le header Authorization (fallback)
                if (!refreshToken) {
                    const authHeader = request.headers.authorization;
                    if (authHeader && authHeader.startsWith('Bearer ')) {
                        refreshToken = authHeader.substring(7);
                        console.log('🔑 [Refresh] Token récupéré depuis le header Authorization');
                    }
                }
                
                if (!refreshToken) {
                    console.log('❌ [Refresh] Aucun refresh token trouvé');
                    console.log('📦 [Refresh] Body:', request.body);
                    console.log('📦 [Refresh] Cookies:', request.cookies);
                    console.log('📦 [Refresh] Headers:', request.headers.authorization);
                    
                    response.status(401).json({ 
                        success: false,
                        error: "No refresh token provided",
                        code: "NO_REFRESH_TOKEN"
                    });
                    return;
                }

                console.log('🔄 [Refresh] Tentative de refresh...');
                console.log(`🔑 [Refresh] Token: ${refreshToken.substring(0, 30)}...`);

                const output = await this.usecase.execute(refreshToken);

                const isProduction = process.env.NODE_ENV === 'production';
                const sameSite = isProduction ? 'strict' : 'lax';

                response.cookie("accessToken", output.accessToken, {
                    httpOnly: true,
                    secure: isProduction,
                    sameSite: sameSite as "strict" | "lax",
                    maxAge: 15 * 60 * 1000,
                    path: '/',
                });

                response.cookie("refreshToken", output.refreshToken, {
                    httpOnly: true,
                    secure: isProduction,
                    sameSite: sameSite as "strict" | "lax",
                    maxAge: 7 * 24 * 60 * 60 * 1000,
                    path: '/',
                });

                console.log('✅ [Refresh] Refresh réussi');

                response.status(200).json({ 
                    success: true,
                    message: "Tokens refreshed successfully",
                    data: {
                        accessToken: output.accessToken,
                        refreshToken: output.refreshToken
                    }
                });
            } catch (error: any) {
                console.error("❌ [Refresh] Erreur:", error);
                
                if (error.message === "Refresh token has been revoked") {
                    response.status(403).json({ 
                        success: false,
                        error: error.message,
                        code: "TOKEN_REVOKED"
                    });
                    return;
                }
                
                response.status(401).json({ 
                    success: false,
                    error: error.message || "Refresh failed",
                    code: "REFRESH_FAILED"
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