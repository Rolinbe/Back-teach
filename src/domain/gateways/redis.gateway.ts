export interface RedisGateway {

    get(key: string): Promise<string | null>;

    set(
        key: string,
        value: string,
        ttl?: number
    ): Promise<void>;

    del(key: string): Promise<void>;

    incr(key: string): Promise<number>;

    expire(key: string, seconds: number): Promise<void>;
}