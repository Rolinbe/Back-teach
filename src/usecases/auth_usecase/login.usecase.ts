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
import crypto from "crypto";
import type { HashGateway } from "../../domain/gateways/hash.gateway.js";
import type { JwtGateway } from "../../domain/gateways/jwt.gateway.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import type { RefreshTokenGateway } from "../../domain/gateways/refresh.gateway.js";
import { hashToken } from "../../infrastructure/security/token.utils.js";

// Dans votre fichier login.usecase.ts
export type LoginInputDto = {
    email: string;
    password: string;
    deviceInfo?: string | null | undefined;
    ipAddress?: string | null | undefined;
};

export type LoginOutputDto = {
    accessToken: string;
    refreshToken: string;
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
        const user = await this.userGateway.findByEmail(email);

        if (!user) {
            throw new Error("Invalid credentials");
        }

        const passwordMatch = await this.hashGateway.compare(password, user.password);

        if (!passwordMatch) {
            throw new Error("Invalid credentials");
        }

        // Nettoyer les tokens expirés
        await this.refreshTokenGateway.cleanupExpiredTokens();

        const sessionId = crypto.randomUUID();

        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            sid: sessionId
        };

        const accessToken = this.jwtGateway.generateAccessToken(payload);
        const refreshToken = this.jwtGateway.generateRefreshToken(payload);
        
        // Hasher et stocker le refresh token
        const tokenHash = hashToken(refreshToken);
        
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

        return {
            accessToken,
            refreshToken
        };
    }
}