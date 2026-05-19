import { createClient } from "redis";

class RedisClient {

    private static instance: RedisClient;

    private client = createClient({
        url: process.env.REDIS_URL!
    });

    private constructor() {}

    private async connect() {

        if (!this.client.isOpen) {

            await this.client.connect();

            console.log(
                "✅ Redis connected"
            );
        }
    }

    public static async getInstance() {

        if (!RedisClient.instance) {

            RedisClient.instance =
                new RedisClient();

            await RedisClient.instance.connect();
        }

        return RedisClient.instance;
    }

    public getClient() {
        return this.client;
    }
}

export async function getRedisClient() {

    const instance =
        await RedisClient.getInstance();

    return instance.getClient();
}