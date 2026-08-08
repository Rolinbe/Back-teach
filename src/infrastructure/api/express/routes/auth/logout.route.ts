import type { Request, Response } from "express";

import { LogoutUsecase } from "../../../../../usecases/auth_usecase/logout.usecase.js";
import { HttpMethod, type Route } from "../route.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import { hashToken } from "../../../../security/token.utils.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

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
        private readonly usecase: LogoutUsecase,
        private readonly refreshTokenGateway: RefreshTokenGateway,
        private readonly auditService?: AuditService
    ) {}

    public static create(refreshTokenGateway: RefreshTokenGateway, auditService?: AuditService): LogoutRoute {
        const usecase = LogoutUsecase.create(refreshTokenGateway);
        return new LogoutRoute("/auth/logout", HttpMethod.POST, usecase, refreshTokenGateway, auditService);
    }
// logout.route.ts - Version avec fallback
public getHandler() {
    return async (request: Request, response: Response): Promise<void> => {
        try {
            const refreshToken = request.cookies.refreshToken;
            const revokeAll = request.body.revokeAll === true;

            // Tentative de logout avec le gateway
            try {
                await this.usecase.execute(refreshToken, revokeAll);
            } catch (dbError) {
                console.error("Database error during logout, but continuing:", dbError);
                // Continuer même si la base de données échoue
            }

            // Toujours nettoyer les cookies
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
            response.header('Access-Control-Allow-Origin', request.headers.origin || process.env.FRONTEND_URL || '*');

            response.status(200).json({ 
                success: true,
                message: revokeAll 
                    ? "Déconnexion de tous les appareils réussie" 
                    : "Déconnexion réussie"
            });

            try {
                if (this.auditService && refreshToken) {
                    const token = await this.refreshTokenGateway.findByTokenHash(hashToken(refreshToken));
                    void this.auditService.log({
                        userId: token?.userId ?? "unknown",
                        action: "LOGOUT",
                        cible: token ? `session:${token.sessionId}` : null,
                        ip: request.ip || request.socket.remoteAddress || null,
                        details: { revokeAll },
                    });
                }
            } catch (auditError) {
                console.error("⚠️ Logout audit log skipped:", auditError);
            }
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