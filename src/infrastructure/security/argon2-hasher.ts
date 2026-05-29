import argon2 from "argon2";
import type { HashGateway } from "../../domain/gateways/hash.gateway.js";

export class Argon2Hasher
    implements HashGateway
{
    private constructor() {}

    public static create() {
        return new Argon2Hasher();
    }

    public async hash(
        value: string
    ): Promise<string> {

        return argon2.hash(value);
    }

    public async compare(
        value: string,
        hashedValue: string
    ): Promise<boolean> {

        return argon2.verify(
            hashedValue,
            value
        );
    }
}