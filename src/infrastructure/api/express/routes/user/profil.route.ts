import type { Request, Response } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";


import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { GetProfileUsecase } from "../../../../../usecases/user_usecase/profile.usecase.js";
/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get current user profile
 *     tags:
 *       - User
 *     security:
 *       - cookieAuth: []
 */
export class ProfileRoute implements Route {

    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: GetProfileUsecase
    ) {}

    public static create(usecase: GetProfileUsecase) {

        return new ProfileRoute(
            "/users/me",
            HttpMethod.GET,
            usecase
        );
    }

    
    public getMiddlewares() {
    return [authMiddleware];
}
    public getHandler() {

        return async (
            req: Request,
            res: Response
        ): Promise<void> => {

            try {

                const userId =
                    req.user!.sub;

                const profile =
                    await this.usecase.execute(userId);

                res.status(200).json(profile);

            } catch (error: any) {

                res.status(400).json({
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