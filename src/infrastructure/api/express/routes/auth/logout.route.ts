import type {
    Request,
    Response
} from "express";

import jwt from "jsonwebtoken";

import {
    LogoutUsecase
} from "../../../../../usecases/auth_usecase/logout.usecase.js";

import {
    HttpMethod,
    type Route
} from "../route.js";

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout user
 *     tags:
 *       - Auth
 *
 *     responses:
 *       200:
 *         description: Logout successful
 */
export class LogoutRoute
implements Route {

    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: LogoutUsecase
    ) {}

    public static create(
        usecase: LogoutUsecase
    ) {

        return new LogoutRoute(
            "/auth/logout",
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

                if (refreshToken) {

                    const payload: any =
                        jwt.decode(
                            refreshToken
                        );

                    if (payload?.sub) {

                        await this.usecase.execute(
                            payload.sub
                        );
                    }
                }

                response.clearCookie(
                    "accessToken",
                    {
                        httpOnly: true,

                        secure:
                            process.env.NODE_ENV
                            === "production",

                        sameSite:
                            "strict",
                    }
                );

                response.clearCookie(
                    "refreshToken",
                    {
                        httpOnly: true,

                        secure:
                            process.env.NODE_ENV
                            === "production",

                        sameSite:
                            "strict",
                    }
                );

                response
                    .status(200)
                    .json({
                        message:
                            "Logout successful"
                    });

            } catch(error: any) {

                response
                    .status(500)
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