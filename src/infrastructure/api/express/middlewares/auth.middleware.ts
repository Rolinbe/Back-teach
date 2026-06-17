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
            // ✅ Headers CORS
            const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
            res.setHeader('Access-Control-Allow-Credentials', 'true');
            res.setHeader('Access-Control-Allow-Origin', frontendUrl);
            
            if (req.method === 'OPTIONS') {
                res.status(200).end();
                return;
            }

            // ✅ Récupération des tokens
            let accessToken = req.cookies?.accessToken;
            const refreshToken = req.cookies?.refreshToken;
            
            // ✅ Fallback: Vérifier le header Authorization
            const authHeader = req.headers.authorization;
            if (!accessToken && authHeader && authHeader.startsWith('Bearer ')) {
                accessToken = authHeader.substring(7);
            }

            // ✅ Log de debug
            if (process.env.NODE_ENV === 'development') {
                console.log(`🔍 Auth - Cookies: ${Object.keys(req.cookies || {})}`);
                console.log(`🔍 Auth - AccessToken présent: ${!!accessToken}`);
                console.log(`🔍 Auth - RefreshToken présent: ${!!refreshToken}`);
            }

            // ✅ ESSAYER L'ACCESS TOKEN D'ABORD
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
                        console.error('❌ Erreur vérification accessToken:', error.message);
                        res.status(401).json({ 
                            success: false,
                            message: "Token invalide",
                            code: "INVALID_TOKEN"
                        });
                        return;
                    }
                    // Token expiré → on continue vers le refresh
                }
            }

            // ✅ REFRESH TOKEN
            if (!refreshToken) {
                res.status(401).json({
                    success: false,
                    message: "Token manquant. Veuillez vous authentifier.",
                    code: "MISSING_TOKEN"
                });
                return;
            }

            try {
                const refreshUsecase = RefreshUsecase.create(jwtService, refreshTokenGateway);
                const { accessToken: newAccessToken, refreshToken: newRefreshToken } = 
                    await refreshUsecase.execute(refreshToken);

                // ✅ Configuration des cookies - COHÉRENTE avec login.route.ts
                const isProduction = process.env.NODE_ENV === 'production';
                const sameSiteValue = isProduction ? 'strict' : 'lax';
                
                res.cookie("accessToken", newAccessToken, {
                    httpOnly: true,
                    secure: isProduction,
                    sameSite: sameSiteValue as "strict" | "lax",
                    maxAge: 15 * 60 * 1000,
                    path: '/',
                    domain: isProduction ? process.env.COOKIE_DOMAIN : undefined,
                });

                res.cookie("refreshToken", newRefreshToken, {
                    httpOnly: true,
                    secure: isProduction,
                    sameSite: sameSiteValue as "strict" | "lax",
                    maxAge: 7 * 24 * 60 * 60 * 1000,
                    path: '/',
                    domain: isProduction ? process.env.COOKIE_DOMAIN : undefined,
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
                console.error('❌ Erreur refresh:', error.message);
                
                res.clearCookie('accessToken', { path: '/' });
                res.clearCookie('refreshToken', { path: '/' });
                
                res.status(401).json({
                    success: false,
                    message: error.message || "Session expirée, veuillez vous reconnecter.",
                    code: "REFRESH_FAILED"
                });
            }
        } catch (error) {
            console.error("❌ AUTH ERROR:", error);
            res.status(500).json({
                success: false,
                message: "Erreur interne d'authentification",
                code: "AUTH_ERROR"
            });
        }
    };
}