import type {
    JwtGateway
} from "../../domain/gateways/jwt.gateway.js";

import type {
    RedisGateway
} from "../../domain/gateways/redis.gateway.js";

import {
    hashToken
} from "../../infrastructure/security/token.utils.js";

export class RefreshUsecase {

    private constructor(
        private readonly jwtGateway: JwtGateway,
        // private readonly redis: RedisGateway
    ) {}

    public static create(
        jwtGateway: JwtGateway,
        // redis: RedisGateway
    ) {

        return new RefreshUsecase(
            jwtGateway
            // redis
        );
    }

    public async execute(
        refreshToken: string
    ) {

        const payload =
            this.jwtGateway
                .verifyRefreshToken<any>(
                    refreshToken
                );

        // const storedHash =
        //     await this.redis.get(
        //         `session:${payload.sub}`
        //     );

        // if (!storedHash) {

        //     throw new Error(
        //         "Session expired"
        //     );
        // }

        // if (
        //     storedHash !==
        //     hashToken(refreshToken)
        // ) {

        //     throw new Error(
        //         "Token reuse detected"
        //     );
        // }

        const newPayload = {

            sub: payload.sub,

            email: payload.email,

            role: payload.role
        };

        const newAccessToken =
            this.jwtGateway
                .generateAccessToken(
                    newPayload
                );

        const newRefreshToken =
            this.jwtGateway
                .generateRefreshToken(
                    newPayload
                );

        // await this.redis.set(
        //     `session:${payload.sub}`,
        //     hashToken(newRefreshToken),
        //     7 * 24 * 60 * 60
        // );

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        };
    }
}