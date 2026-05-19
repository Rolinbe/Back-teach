import type {
    Request,
    Response
} from "express";

import {
    RefreshUsecase
} from "../../../../../usecases/auth_usecase/refresh.usecase.js";

import {
    HttpMethod,
    type Route
} from "../route.js";

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags:
 *       - Auth
 *
 *     responses:
 *       200:
 *         description: Token refreshed
 *
 *       401:
 *         description: Invalid refresh token
 *
 *     security: []
 */
export class RefreshRoute
implements Route {

    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: RefreshUsecase
    ) {}

    public static create(
        usecase: RefreshUsecase
    ) {

        return new RefreshRoute(
            "/auth/refresh",
            HttpMethod.POST,
            usecase
        );
    }

    public getHandler() {

        return async (
            request: Request,
            response: Response
        ): Promise<void> => {

            try {

                const refreshToken =
                    request.cookies
                        ?.refreshToken;

                if (!refreshToken) {

                    response
                        .status(401)
                        .json({
                            error:
                                "Refresh token missing"
                        });

                    return;
                }

                const output =
                    await this.usecase.execute(
                        refreshToken
                    );

                response.cookie(
                    "accessToken",
                    output.accessToken,
                    {
                        httpOnly: true,

                        secure:
                            process.env.NODE_ENV
                            === "production",

                        sameSite:
                            "strict",

                        maxAge:
                            15 * 60 * 1000,
                    }
                );

                response.cookie(
                    "refreshToken",
                    output.refreshToken,
                    {
                        httpOnly: true,

                        secure:
                            process.env.NODE_ENV
                            === "production",

                        sameSite:
                            "strict",

                        maxAge:
                            7 * 24 * 60 * 60 * 1000,
                    }
                );

                response
                    .status(200)
                    .json({
                        message:
                            "Token refreshed"
                    });

            } catch(error: any) {

                response
                    .status(401)
                    .json({
                        error:
                            error.message
                    });
            }
        };
    }

    public getPath(): string {

        return this.path;
    }

    public getMethod(): HttpMethod {

        return this.method;
    }
}