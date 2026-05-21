

import fs from "fs";

import path from "path";

import jwt from "jsonwebtoken";

import type{ JwtGateway } from "../../domain/gateways/jwt.gateway.js";

export class JwtService
implements JwtGateway {

    private readonly privateKey: Buffer;

    private readonly publicKey: Buffer;

    private constructor() {

        this.privateKey = fs.readFileSync(
            path.resolve(
                "src/infrastructure/security/key/private.pem"
            )
        );

        this.publicKey = fs.readFileSync(
            path.resolve(
                "src/infrastructure/security/key/public.pem"
            )
        );
    }

    public static create() {
        return new JwtService();
    }

    public generateAccessToken(
        payload: object
    ): string {

        return jwt.sign(
            payload,
            this.privateKey,
            {
                algorithm: "RS256",

                expiresIn: "15m",
            }
        );
    }

    public generateRefreshToken(
        payload: object
    ): string {

        return jwt.sign(
            payload,
            this.privateKey,
            {
                algorithm: "RS256",

                expiresIn: "7d",
            }
        );
    }

    public verifyAccessToken<T>(
        token: string
    ): T {

        return jwt.verify(
            token,
            this.publicKey,
            {
                algorithms: ["RS256"],
            }
        ) as T;
    }

    public verifyRefreshToken<T>(
        token: string
    ): T {

        return jwt.verify(
            token,
            this.publicKey,
            {
                algorithms: ["RS256"],
            }
        ) as T;
    }
}