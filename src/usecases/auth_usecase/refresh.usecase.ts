// src/usecases/auth_usecase/refresh.usecase.ts

import crypto from "crypto";
import type { JwtGateway } from "../../domain/gateways/jwt.gateway.js";
import type { RefreshTokenGateway } from "../../domain/gateways/refresh.gateway.js";
import { hashToken } from "../../infrastructure/security/token.utils.js";

export class RefreshUsecase {
    private constructor(
        private readonly jwtGateway: JwtGateway,
        private readonly refreshTokenGateway: RefreshTokenGateway
    ) {}

    public static create(
        jwtGateway: JwtGateway,
        refreshTokenGateway: RefreshTokenGateway
    ) {
        return new RefreshUsecase(jwtGateway, refreshTokenGateway);
    }

    public async execute(refreshToken: string) {
        // 1. Vérifier et décoder le refresh token
        let payload;
        try {
            payload = this.jwtGateway.verifyRefreshToken<any>(refreshToken);
            console.log(`✅ Token décodé, user: ${payload.sub}, session: ${payload.sid}`);
        } catch (error: any) {
            console.error(`❌ Token verification failed: ${error.message}`);
            if (error.message === "Token expired") {
                throw new Error("Refresh token expired");
            }
            throw new Error("Invalid refresh token");
        }

        if (!payload || !payload.sub || !payload.sid) {
            throw new Error("Invalid refresh token payload");
        }

        // 2. Vérifier en base
        const tokenHash = hashToken(refreshToken);
        const storedToken = await this.refreshTokenGateway.findByTokenHash(tokenHash);

        if (!storedToken) {
            console.error(`❌ Token not found in database`);
            throw new Error("Refresh token not found");
        }

        // 3. Vérifier si révoqué
        if (storedToken.revoked) {
            console.error(`❌ Token revoked`);
            throw new Error("Refresh token has been revoked");
        }

        // 4. Vérifier l'expiration
        if (storedToken.expiresAt < new Date()) {
            console.error(`❌ Token expired`);
            await this.refreshTokenGateway.revoke(storedToken.id, "Token expired");
            throw new Error("Refresh token expired");
        }

        // 5. Vérifier la correspondance session
        if (storedToken.userId !== payload.sub || storedToken.sessionId !== payload.sid) {
            throw new Error("Invalid session");
        }

        // 6. Mettre à jour la date de dernière utilisation
        await this.refreshTokenGateway.updateLastUsed(storedToken.id);

        // 7. ✅ ROTATION DU TOKEN : révoquer l'ancien
        await this.refreshTokenGateway.revoke(storedToken.id, "Rotated on refresh");

        // 8. ✅ Générer un NOUVEAU sessionId (pour éviter l'erreur de contrainte)
        const newSessionId = crypto.randomUUID();
        console.log(`🔄 Nouvelle session créée: ${newSessionId.substring(0, 8)}`);

        const newPayload = {
            sub: payload.sub,
            email: payload.email,
            role: payload.role,
            sid: newSessionId  // ✅ Nouveau sessionId
        };

        const newAccessToken = this.jwtGateway.generateAccessToken(newPayload);
        const newRefreshToken = this.jwtGateway.generateRefreshToken(newPayload);
        const newTokenHash = hashToken(newRefreshToken);

        // 9. ✅ Stocker le nouveau refresh token (avec NOUVEAU sessionId)
        await this.refreshTokenGateway.save({
            id: crypto.randomUUID(),
            tokenHash: newTokenHash,
            userId: payload.sub,
            sessionId: newSessionId,  // ✅ Nouveau sessionId, pas l'ancien
            deviceInfo: storedToken.deviceInfo || null,
            ipAddress: storedToken.ipAddress || null,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            revoked: false,
            revokedAt: null,
            revokedReason: null,
            lastUsedAt: new Date()
        });

        console.log(`✅ Refresh réussi - User: ${payload.sub}, Nouvelle Session: ${newSessionId.substring(0, 8)}`);

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            sessionId: newSessionId
        };
    }
}