// src/infrastructure/api/express/middlewares/auth.middleware.ts
import type { Request, Response, NextFunction } from "express";
import { JwtService } from "../../../security/jwt.service.js";
import type { RefreshTokenGateway } from "../../../../domain/gateways/refresh.gateway.js";
import { RefreshUsecase } from "../../../../usecases/auth_usecase/refresh.usecase.js";

const jwtService = JwtService.create();

export function authMiddleware(refreshTokenGateway: RefreshTokenGateway) {
    return async function(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            // Headers CORS
            const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
            res.setHeader('Access-Control-Allow-Credentials', 'true');
            res.setHeader('Access-Control-Allow-Origin', frontendUrl);
            
            if (req.method === 'OPTIONS') {
                res.status(200).end();
                return;
            }

            // Support à la fois cookie et header Authorization
            let accessToken = req.cookies?.accessToken;
            const refreshToken = req.cookies?.refreshToken;
            
            // Vérifier le header Authorization
            const authHeader = req.headers.authorization;
            if (!accessToken && authHeader && authHeader.startsWith('Bearer ')) {
                accessToken = authHeader.substring(7);
            }

            // ESSAYER L'ACCESS TOKEN D'ABORD
            if (accessToken) {
                try {
                    const payload = jwtService.verifyAccessToken<any>(accessToken);
                    (req as any).user = {
                        sub: payload.sub,
                        email: payload.email,
                        role: payload.role,
                        sid: payload.sid
                    };
                    return next();
                } catch (error: any) {
                    if (error.name !== "TokenExpiredError") {
                        res.status(401).json({ error: "Invalid access token" });
                        return;
                    }
                }
            }

            // REFRESH TOKEN : tenter de rafraîchir
            if (!refreshToken) {
                res.status(401).json({ error: "No refresh token provided" });
                return;
            }

            try {
                const refreshUsecase = RefreshUsecase.create(jwtService, refreshTokenGateway);
                const { accessToken: newAccessToken, refreshToken: newRefreshToken } = 
                    await refreshUsecase.execute(refreshToken);

                const isCrossOrigin = process.env.FRONTEND_URL !== undefined;
                const sameSiteValue = isCrossOrigin ? "none" : "strict";
                
                res.cookie("accessToken", newAccessToken, {
                    httpOnly: true,
                    secure: true,
                    sameSite: sameSiteValue as "none" | "strict",
                    maxAge: 15 * 60 * 1000,
                    domain: process.env.COOKIE_DOMAIN || undefined,
                });

                res.cookie("refreshToken", newRefreshToken, {
                    httpOnly: true,
                    secure: true,
                    sameSite: sameSiteValue as "none" | "strict",
                    maxAge: 7 * 24 * 60 * 60 * 1000,
                    domain: process.env.COOKIE_DOMAIN || undefined,
                });

                const payload = jwtService.verifyAccessToken<any>(newAccessToken);
                (req as any).user = {
                    sub: payload.sub,
                    email: payload.email,
                    role: payload.role,
                    sid: payload.sid
                };

                res.setHeader('X-Token-Refreshed', 'true');
                next();
            } catch (error: any) {
                res.clearCookie('accessToken');
                res.clearCookie('refreshToken');
                res.status(401).json({ error: error.message || "Refresh failed" });
            }
        } catch (error) {
            console.error("AUTH ERROR:", error);
            res.status(500).json({ error: "Internal auth error" });
        }
    };
}