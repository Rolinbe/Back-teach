import type { Request, RequestHandler, Response } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";


import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { GetProfileUsecase } from "../../../../../usecases/user_usecase/profile.usecase.js";


/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Get admin dashboard
 *     tags:
 *       - User
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Admin dashboard
 *       401:
 *         description: Unauthorized
 */

export class AdminRoute implements Route {

    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: GetProfileUsecase
    ) {}

    public static create(usecase: GetProfileUsecase) {

        return new AdminRoute(
            "/admin/dashboard",
            HttpMethod.GET,
            usecase
        );
    }

    public getMiddlewares() {
        return [
            authMiddleware,
            rbacMiddleware(["ADMIN"])
        ];
    }

     public getHandler(): RequestHandler {
        const usecase = this.usecase;

        return async (req: Request, res: Response): Promise<void> => {
            try {
                const user = req.user;

                if (!user?.sub) {
                    res.status(401).json({ error: "Unauthorized" });
                    return;
                }

                const profile = await usecase.execute(user.sub);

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