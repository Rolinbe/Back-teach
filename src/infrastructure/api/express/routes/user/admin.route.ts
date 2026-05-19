import type { Request, Response } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";


import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";


/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Get adin dashboard
 *     tags:
 *       - User
 *     security:
 *       - cookieAuth: []
 */

export class AdminRoute implements Route {

    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod
    ) {}

    public static create() {

        return new AdminRoute(
            "/admin/dashboard",
            HttpMethod.GET
        );
    }

    public getMiddlewares() {
        return [
            authMiddleware,
            rbacMiddleware(["ADMIN"])
        ];
    }

    public getHandler() {

        return async (
            req: Request,
            res: Response
        ) => {

            res.json({
                message: "Welcome admin",
                user: req.user
            });
        };
    }

    public getPath() {
        return this.path;
    }

    public getMethod() {
        return this.method;
    }
}