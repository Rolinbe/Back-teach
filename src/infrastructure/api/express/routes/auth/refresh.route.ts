import type { Request, Response } from "express";
import { RefreshUsecase } from "../../../../../usecases/auth_usecase/refresh.usecase.js";
import { HttpMethod, type Route } from "../route.js";
import { JwtGateway } from "../../../../../domain/gateways/jwt.gateway.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Token refreshed
 *       401:
 *         description: Invalid refresh token
 */
export class RefreshRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: RefreshUsecase
    ) {}

    public static create(
        jwtGateway: JwtGateway,
        refreshTokenGateway: RefreshTokenGateway  // ← DEUXIÈME ARGUMENT REQUIS
    ): RefreshRoute {
        const usecase = RefreshUsecase.create(jwtGateway, refreshTokenGateway);
        return new RefreshRoute("/auth/refresh", HttpMethod.POST, usecase);
    }

    public getMiddlewares() {
        return [];  // Aucun middleware spécifique
    }

    public getHandler() {
        return async (request: Request, response: Response): Promise<void> => {
            try {
                const refreshToken = request.cookies.refreshToken;
                
                if (!refreshToken) {
                    response.status(401).json({ error: "No refresh token provided" });
                    return;
                }

                const output = await this.usecase.execute(refreshToken);

                response.cookie("accessToken", output.accessToken, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "strict" as const,
                    maxAge: 15 * 60 * 1000
                });

                response.cookie("refreshToken", output.refreshToken, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "strict" as const,
                    maxAge: 7 * 24 * 60 * 60 * 1000
                });

                response.status(200).json({ message: "Tokens refreshed successfully" });
            } catch (error: any) {
                response.status(401).json({ error: error.message });
            }
        };
    }

    public getPath(): string { return this.path; }
    public getMethod(): HttpMethod { return this.method; }
}