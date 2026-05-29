import type {
    RedisGateway
} from "../../domain/gateways/redis.gateway.js";

export class LogoutUsecase {

    private constructor(
        // private readonly redis: RedisGateway
    ) {}

    public static create(
        // redis: RedisGateway
    ) {

        return new LogoutUsecase(
            // redis
        );
    }

    public async execute(
        userId: string
    ) {

        // await this.redis.del(
        //     `session:${userId}`
        // );

        return {
            message:
                "Logout successful"
        };
    }
}