// import crypto from "crypto";
// import type { HashGateway } from "../../domain/gateways/hash.gateway.js";
// import type { JwtGateway } from "../../domain/gateways/jwt.gateway.js";
// import type { UserGateway } from "../../domain/gateways/user_gateway.js";
// import type { RedisGateway } from "../../domain/gateways/redis.gateway.js";
// import { hashToken } from "../../infrastructure/security/token.utils.js";

// export type LoginInputDto = {
//     email: string;
//     password: string;
// };

// export type LoginOutputDto = {
//     accessToken: string;
//     refreshToken: string;
// };

// export class LoginUsecase {

//     private constructor(
//         private readonly userGateway: UserGateway,
//         private readonly hashGateway: HashGateway,
//         private readonly jwtGateway: JwtGateway,
//         // private readonly redis: RedisGateway
//     ) {}

//     public static create(
//         userGateway: UserGateway,
//         hashGateway: HashGateway,
//         jwtGateway: JwtGateway,
//         // redis: RedisGateway
//     ) {
//         return new LoginUsecase(userGateway, hashGateway, jwtGateway);
//     }

//     public async execute({
//         email,
//         password
//     }: LoginInputDto): Promise<LoginOutputDto> {

//         const user = await this.userGateway.findByEmail(email);

//         if (!user) {
//             throw new Error("Invalid credentials");
//         }

//         const passwordMatch = await this.hashGateway.compare(
//             password,
//             user.password
//         );

//         if (!passwordMatch) {
//             throw new Error("Invalid credentials");
//         }

//         const sessionId = crypto.randomUUID();

//         const payload = {
//             sub: user.id,
//             email: user.email,
//             role: user.role,
//             sid: sessionId
//         };

//         const accessToken = this.jwtGateway.generateAccessToken(payload);
//         const refreshToken = this.jwtGateway.generateRefreshToken(payload);

//         // await this.redis.set(
//         //     `session:${user.id}:${sessionId}`,
//         //     hashToken(refreshToken),
//         //     7 * 24 * 60 * 60
//         // );

//         return {
//             accessToken,
//             refreshToken
//         };
//     }
// }

// src/usecases/auth_usecase/login.usecase.ts
// src/usecases/auth_usecase/login.usecase.ts

import crypto from "crypto";
import type { HashGateway } from "../../domain/gateways/hash.gateway.js";
import type { JwtGateway } from "../../domain/gateways/jwt.gateway.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import type { RefreshTokenGateway } from "../../domain/gateways/refresh.gateway.js";
import { hashToken } from "../../infrastructure/security/token.utils.js";

export type LoginInputDto = {
    email: string;
    password: string;
    deviceInfo?: string | null | undefined;
    ipAddress?: string | null | undefined;
};

export type LoginOutputDto = {
    accessToken: string;
    refreshToken: string;
    sessionId?: string;
};

export class LoginUsecase {
    private constructor(
        private readonly userGateway: UserGateway,
        private readonly hashGateway: HashGateway,
        private readonly jwtGateway: JwtGateway,
        private readonly refreshTokenGateway: RefreshTokenGateway
    ) {}

    public static create(
        userGateway: UserGateway,
        hashGateway: HashGateway,
        jwtGateway: JwtGateway,
        refreshTokenGateway: RefreshTokenGateway
    ) {
        return new LoginUsecase(userGateway, hashGateway, jwtGateway, refreshTokenGateway);
    }

    public async execute({
        email,
        password,
        deviceInfo,
        ipAddress
    }: LoginInputDto): Promise<LoginOutputDto> {
        try {
            console.log(`🔍 Login attempt for email: ${email}`);

            // 1. Vérifier l'utilisateur
            const user = await this.userGateway.findByEmail(email);
            if (!user) {
                console.warn(`❌ User not found: ${email}`);
                throw new Error("Invalid credentials");
            }

            // 2. Vérifier le mot de passe
            const passwordMatch = await this.hashGateway.compare(password, user.password);
            if (!passwordMatch) {
                console.warn(`❌ Invalid password for: ${email}`);
                throw new Error("Invalid credentials");
            }

            console.log(`✅ User authenticated: ${user.id}`);

            // 3. Nettoyer les tokens expirés
            const cleanedCount = await this.refreshTokenGateway.cleanupExpiredTokens();
            if (cleanedCount > 0) {
                console.log(`🧹 Cleaned up ${cleanedCount} expired tokens`);
            }

            // 4. Créer la session
            const sessionId = crypto.randomUUID();
            const payload = {
                sub: user.id,
                email: user.email,
                role: user.role,
                sid: sessionId
            };

            // 5. Générer les tokens
            const accessToken = this.jwtGateway.generateAccessToken(payload);
            const refreshToken = this.jwtGateway.generateRefreshToken(payload);
            
            // 6. Hasher et stocker le refresh token
            const tokenHash = hashToken(refreshToken);
            
            console.log(`💾 Saving refresh token for user ${user.id}, session ${sessionId.substring(0, 8)}...`);

            await this.refreshTokenGateway.save({
                id: crypto.randomUUID(),
                tokenHash: tokenHash,
                userId: user.id,
                sessionId: sessionId,
                deviceInfo: deviceInfo || null,
                ipAddress: ipAddress || null,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                revoked: false,
                revokedAt: null,
                revokedReason: null,
                lastUsedAt: new Date()
            });

            console.log(`✅ Login successful for user ${user.id}, session ${sessionId.substring(0, 8)}...`);

            return {
                accessToken,
                refreshToken,
                sessionId
            };
        } catch (error: any) {
            console.error(`❌ Login error for ${email}:`, error.message);
            throw error;
        }
    }
}