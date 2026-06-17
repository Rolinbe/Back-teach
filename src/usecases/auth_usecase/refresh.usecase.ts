// src/usecases/auth_usecase/refresh.usecase.ts
import crypto from "crypto";
import type { JwtGateway } from "../../domain/gateways/jwt.gateway.js";
import type { RefreshTokenGateway } from "../../domain/gateways/refresh.gateway.js";
import { hashToken } from "../../infrastructure/security/token.utils.js";

// ✅ Période de grâce pour éviter les erreurs en développement
const GRACE_PERIOD_MS = 30000; // 30 secondes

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
        // ============================================================
        // 1. Vérifier et décoder le refresh token
        // ============================================================
        let payload;
        try {
            payload = this.jwtGateway.verifyRefreshToken<any>(refreshToken);
        } catch (error: any) {
            if (error.message === "Token expired") {
                throw new Error("Refresh token expired");
            }
            throw new Error("Invalid refresh token");
        }

        if (!payload || !payload.sub || !payload.sid) {
            throw new Error("Invalid refresh token payload");
        }

        // ============================================================
        // 2. Rechercher le token en base
        // ============================================================
        const tokenHash = hashToken(refreshToken);
        let storedToken = await this.refreshTokenGateway.findByTokenHash(tokenHash);

        // ✅ Si le token n'est pas trouvé, vérifier s'il a été révoqué récemment
        let isGracePeriod = false;
        
        if (!storedToken) {
            // ✅ Vérifier dans les tokens révoqués (période de grâce)
            const revokedToken = await this.refreshTokenGateway.findRevokedByHash(tokenHash);
            if (revokedToken) {
                const timeSinceRevocation = Date.now() - revokedToken.revokedAt!.getTime();
                if (timeSinceRevocation < GRACE_PERIOD_MS) {
                    console.log(`🔄 Grace period: token révoqué il y a ${timeSinceRevocation}ms, accepté`);
                    isGracePeriod = true;
                    storedToken = revokedToken;
                    // ✅ Mettre à jour le payload avec les données du token révoqué
                    payload = { 
                        sub: revokedToken.userId, 
                        sid: revokedToken.sessionId 
                    };
                } else {
                    console.warn(`⚠️ Token révoqué depuis ${timeSinceRevocation}ms, hors période de grâce`);
                    throw new Error("Refresh token has been revoked");
                }
            } else {
                throw new Error("Refresh token not found");
            }
        }

        // ✅ Vérifier si révoqué (hors période de grâce)
        if (storedToken.revoked && !isGracePeriod) {
            const timeSinceRevocation = storedToken.revokedAt 
                ? Date.now() - storedToken.revokedAt.getTime() 
                : Infinity;
            
            if (timeSinceRevocation < GRACE_PERIOD_MS) {
                console.log(`🔄 Grace period: ${timeSinceRevocation}ms < ${GRACE_PERIOD_MS}ms, token accepté`);
                isGracePeriod = true;
            } else {
                console.warn(`⚠️ Token révoqué depuis ${timeSinceRevocation}ms, refusé`);
                throw new Error("Refresh token has been revoked");
            }
        }

        // ✅ Vérifier l'expiration
        if (storedToken.expiresAt < new Date()) {
            await this.refreshTokenGateway.revoke(storedToken.id, "Token expired");
            throw new Error("Refresh token expired");
        }

        // ✅ Vérifier la correspondance session (sécurité)
        if (storedToken.userId !== payload.sub || storedToken.sessionId !== payload.sid) {
            console.warn('⚠️ Session mismatch - possible token reuse attack?');
            throw new Error("Invalid session");
        }

        // ============================================================
        // 3. Mettre à jour le token
        // ============================================================
        await this.refreshTokenGateway.updateLastUsed(storedToken.id);

        // ✅ Rotation : Révoquer l'ancien token (avec timestamp)
        await this.refreshTokenGateway.revoke(storedToken.id, "Rotated on refresh");

        // ============================================================
        // 4. Générer de nouveaux tokens
        // ============================================================
        // ✅ En période de grâce, on garde le même sessionId
        const newSessionId = isGracePeriod ? payload.sid : crypto.randomUUID();
        
        const newPayload = {
            sub: payload.sub,
            email: payload.email,
            role: payload.role,
            sid: newSessionId
        };

        const newAccessToken = this.jwtGateway.generateAccessToken(newPayload);
        const newRefreshToken = this.jwtGateway.generateRefreshToken(newPayload);
        const newTokenHash = hashToken(newRefreshToken);

        // ============================================================
        // 5. Stocker le nouveau refresh token
        // ============================================================
        const newTokenData: any = {
            id: crypto.randomUUID(),
            tokenHash: newTokenHash,
            userId: payload.sub,
            sessionId: newSessionId,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            revoked: false,
            revokedAt: null,
            revokedReason: null,
            lastUsedAt: new Date()
        };

        // ✅ Conserver les métadonnées si disponibles
        if (storedToken.deviceInfo !== undefined && storedToken.deviceInfo !== null) {
            newTokenData.deviceInfo = storedToken.deviceInfo;
        }
        if (storedToken.ipAddress !== undefined && storedToken.ipAddress !== null) {
            newTokenData.ipAddress = storedToken.ipAddress;
        }

        await this.refreshTokenGateway.save(newTokenData);

        console.log(`✅ Refresh réussi - User: ${payload.sub}, Session: ${newSessionId}, Grace: ${isGracePeriod}`);

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        };
    }
}