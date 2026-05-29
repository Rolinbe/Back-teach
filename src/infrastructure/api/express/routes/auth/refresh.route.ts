import type { Request, Response } from "express";
import { RefreshUsecase } from "../../../../../usecases/auth_usecase/refresh.usecase.js";
import { HttpMethod, type Route } from "../route.js";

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

    public static create(usecase: RefreshUsecase) {
        return new RefreshRoute("/auth/refresh", HttpMethod.POST, usecase);
    }

    public getHandler() {
        const usecase = this.usecase;

        return async (req: Request, res: Response): Promise<void> => {
            try {
                const refreshToken = req.cookies?.refreshToken;

                if (!refreshToken) {
                    res.status(401).json({ error: "Refresh token missing" });
                    return;
                }

                const output = await usecase.execute(refreshToken);

                const cookieOptions = {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "strict" as const,
                };

                res.cookie("accessToken", output.accessToken, {
                    ...cookieOptions,
                    maxAge: 15 * 60 * 1000
                });

                res.cookie("refreshToken", output.refreshToken, {
                    ...cookieOptions,
                    maxAge: 7 * 24 * 60 * 60 * 1000
                });

                res.status(200).json({
                    message: "Token refreshed"
                });

            } catch (error: any) {
                res.status(401).json({
                    error: error.message
                });
            }
        };
    }

    public getPath() {
        return this.path;
    }

    public getMethod() {
        return this.method;
    }
}