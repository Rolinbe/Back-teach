// import type {
//     JwtGateway
// } from "../../domain/gateways/jwt.gateway.js";

// import type {
//     RedisGateway
// } from "../../domain/gateways/redis.gateway.js";

// import {
//     hashToken
// } from "../../infrastructure/security/token.utils.js";

// export class RefreshUsecase {

//     private constructor(
//         private readonly jwtGateway: JwtGateway,
//         // private readonly redis: RedisGateway
//     ) {}

//     public static create(
//         jwtGateway: JwtGateway,
//         // redis: RedisGateway
//     ) {

//         return new RefreshUsecase(
//             jwtGateway
//             // redis
//         );
//     }

//     public async execute(
//         refreshToken: string
//     ) {

//         const payload =
//             this.jwtGateway
//                 .verifyRefreshToken<any>(
//                     refreshToken
//                 );

//         // const storedHash =
//         //     await this.redis.get(
//         //         `session:${payload.sub}`
//         //     );

//         // if (!storedHash) {

//         //     throw new Error(
//         //         "Session expired"
//         //     );
//         // }

//         // if (
//         //     storedHash !==
//         //     hashToken(refreshToken)
//         // ) {

//         //     throw new Error(
//         //         "Token reuse detected"
//         //     );
//         // }

//         const newPayload = {

//             sub: payload.sub,

//             email: payload.email,

//             role: payload.role
//         };

//         const newAccessToken =
//             this.jwtGateway
//                 .generateAccessToken(
//                     newPayload
//                 );

//         const newRefreshToken =
//             this.jwtGateway
//                 .generateRefreshToken(
//                     newPayload
//                 );

//         // await this.redis.set(
//         //     `session:${payload.sub}`,
//         //     hashToken(newRefreshToken),
//         //     7 * 24 * 60 * 60
//         // );

//         return {
//             accessToken: newAccessToken,
//             refreshToken: newRefreshToken
//         };
//     }
// }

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
        } catch (error: any) {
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
            throw new Error("Refresh token not found");
        }

        // 3. Vérifier si révoqué
        if (storedToken.revoked) {
            throw new Error("Refresh token has been revoked");
        }

        // 4. Vérifier l'expiration
        if (storedToken.expiresAt < new Date()) {
            await this.refreshTokenGateway.revoke(storedToken.id, "Token expired");
            throw new Error("Refresh token expired");
        }

        // 5. Vérifier la correspondance session
        if (storedToken.userId !== payload.sub || storedToken.sessionId !== payload.sid) {
            throw new Error("Invalid session");
        }

        // 6. Mettre à jour la date de dernière utilisation
        await this.refreshTokenGateway.updateLastUsed(storedToken.id);

        // 7. ROTATION DU TOKEN : révoquer l'ancien
        await this.refreshTokenGateway.revoke(storedToken.id, "Rotated on refresh");

        // 8. Générer de nouveaux tokens avec NOUVEAU sessionId
        const newSessionId = crypto.randomUUID();
        const newPayload = {
            sub: payload.sub,
            email: payload.email,
            role: payload.role,
            sid: newSessionId
        };

        const newAccessToken = this.jwtGateway.generateAccessToken(newPayload);
        const newRefreshToken = this.jwtGateway.generateRefreshToken(newPayload);
        const newTokenHash = hashToken(newRefreshToken);

        // 9. Stocker le nouveau refresh token
      // Dans refresh.usecase.ts - Version corrigée
// 9. Stocker le nouveau refresh token
// 9. Stocker le nouveau refresh token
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

// Ajouter deviceInfo seulement si défini
if (storedToken.deviceInfo !== undefined && storedToken.deviceInfo !== null) {
    newTokenData.deviceInfo = storedToken.deviceInfo;
}

// Ajouter ipAddress seulement si défini
if (storedToken.ipAddress !== undefined && storedToken.ipAddress !== null) {
    newTokenData.ipAddress = storedToken.ipAddress;
}

await this.refreshTokenGateway.save(newTokenData);

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        };
    }
}