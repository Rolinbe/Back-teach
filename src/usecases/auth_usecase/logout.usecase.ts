// import type {
//     RedisGateway
// } from "../../domain/gateways/redis.gateway.js";

// export class LogoutUsecase {

//     private constructor(
//         // private readonly redis: RedisGateway
//     ) {}

//     public static create(
//         // redis: RedisGateway
//     ) {

//         return new LogoutUsecase(
//             // redis
//         );
//     }

//     public async execute(
//         userId: string
//     ) {

//         // await this.redis.del(
//         //     `session:${userId}`
//         // );

//         return {
//             message:
//                 "Logout successful"
//         };
//     }
// }

// src/usecases/auth_usecase/logout.usecase.ts
import type { RefreshTokenGateway } from "../../domain/gateways/refresh.gateway.js";
import { hashToken } from "../../infrastructure/security/token.utils.js";

export class LogoutUsecase {
    private constructor(
        private readonly refreshTokenGateway: RefreshTokenGateway
    ) {}

    public static create(refreshTokenGateway: RefreshTokenGateway) {
        return new LogoutUsecase(refreshTokenGateway);
    }

    public async execute(refreshToken: string, revokeAll: boolean = false): Promise<void> {
        if (!refreshToken) {
            return;
        }

        const tokenHash = hashToken(refreshToken);
        const storedToken = await this.refreshTokenGateway.findByTokenHash(tokenHash);

        if (!storedToken) {
            return;
        }

        if (revokeAll) {
            // Révoquer tous les tokens de l'utilisateur (logout from all devices)
            await this.refreshTokenGateway.revokeAllUserTokens(storedToken.userId);
        } else {
            // Révoquer uniquement le token actuel
            await this.refreshTokenGateway.revoke(storedToken.id, "User logout");
        }
    }
}