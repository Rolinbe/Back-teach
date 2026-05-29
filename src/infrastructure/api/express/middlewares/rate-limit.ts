import { RedisGateway } from "../../../../domain/gateways/redis.gateway";

export function rateLimiter(redis: RedisGateway) {

    return async (req: any, res: any, next: any) => {

        const key = `rate:${req.ip}`;

        const count =
            await redis.incr(key);

        if (count === 1) {
            await redis.expire(key, 60);
        }

        if (count > 5) {
            return res.status(429).json({
                error: "Too many requests"
            });
        }

        next();
    };
}