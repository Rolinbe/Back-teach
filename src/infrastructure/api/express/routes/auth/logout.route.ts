import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

import { LogoutUsecase } from "../../../../../usecases/auth_usecase/logout.usecase.js";
import { HttpMethod, type Route } from "../route.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout user
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 */
export class LogoutRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: LogoutUsecase
    ) {}

    public static create(refreshTokenGateway: RefreshTokenGateway): LogoutRoute {
        const usecase = LogoutUsecase.create(refreshTokenGateway);
        return new LogoutRoute("/auth/logout", HttpMethod.POST, usecase);
    }

    public getHandler() {
        return async (request: Request, response: Response): Promise<void> => {
            try {
                const refreshToken = request.cookies.refreshToken;
                const revokeAll = request.body.revokeAll === true;

                await this.usecase.execute(refreshToken, revokeAll);

                // Nettoyer les cookies
                response.clearCookie('accessToken');
                response.clearCookie('refreshToken');

                response.status(200).json({ message: "Logout successful" });
            } catch (error: any) {
                response.status(500).json({ error: error.message });
            }
        };
    }

    public getPath(): string { return this.path; }
    public getMethod(): HttpMethod { return this.method; }
}
// export class LogoutRoute implements Route {

//     private constructor(
//         private readonly path: string,
//         private readonly method: HttpMethod,
//         private readonly usecase: LogoutUsecase
//     ) {}

//     public static create(usecase: LogoutUsecase) {
//         return new LogoutRoute("/auth/logout", HttpMethod.POST, usecase);
//     }

//     public getHandler() {
//         const usecase = this.usecase;

//         return async (req: Request, res: Response): Promise<void> => {
//             try {
//                 const refreshToken = req.cookies?.refreshToken;

//                 if (refreshToken) {
//                     const payload: any = jwt.decode(refreshToken);

//                     if (payload?.sub) {
//                         await usecase.execute(payload.sub);
//                     }
//                 }

//                 const cookieOptions = {
//                     httpOnly: true,
//                     secure: process.env.NODE_ENV === "production",
//                     sameSite: "strict" as const
//                 };

//                 res.clearCookie("accessToken", cookieOptions);
//                 res.clearCookie("refreshToken", cookieOptions);

//                 res.status(200).json({
//                     message: "Logout successful"
//                 });

//             } catch (error: any) {
//                 res.status(500).json({
//                     error: error.message
//                 });
//             }
//         };
//     }

//     public getPath() {
//         return this.path;
//     }

//     public getMethod() {
//         return this.method;
//     }
// }