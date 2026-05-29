// import type { Request, Response, NextFunction } from "express";
// import { JwtService } from "../../../security/jwt.service.js";

// const jwtService = JwtService.create();

// export function authMiddleware(
//     req: Request,
//     res: Response,
//     next: NextFunction
// ) {
//     try {

//         console.log("COOKIES =>", req.cookies);

//         const token = req.cookies?.accessToken;

//         if (!token) {
//             return res.status(401).json({
//                 error: "Unauthorized: missing token"
//             });
//         }

//         let payload;

//         try {
//             payload = jwtService.verifyAccessToken<any>(token);
//         } catch {
//             return res.status(401).json({
//                 error: "Invalid or expired token"
//             });
//         }

//         if (!payload?.sub) {
//             return res.status(401).json({
//                 error: "Invalid token payload"
//             });
//         }

//         req.user = {
//             sub: String(payload.sub),
//             email: String(payload.email ?? ""),
//             role: String(payload.role ?? "user")
//         };

//         return next();

//     } catch (error) {

//         console.error("AUTH ERROR:", error);

//         return res.status(500).json({
//             error: "Internal auth error"
//         });
//     }
// }

import type {
    Request,
    Response,
    NextFunction
} from "express";

import jwt from "jsonwebtoken";

import { JwtService }
from "../../../security/jwt.service.js";

const jwtService = JwtService.create();

export async function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const accessToken =
            req.cookies?.accessToken;

        if (!accessToken) {

            res.status(401).json({
                error: "Access token missing"
            });

            return;
        }

        // ✅ ACCESS TOKEN VALIDE
        const payload =
            jwtService.verifyAccessToken<any>(
                accessToken
            );

        req.user = {
            sub: payload.sub,
            email: payload.email,
            role: payload.role
        };

        next();

    } catch (error: any) {

        // ✅ SI ACCESS TOKEN EXPIRE
        if (error.name === "TokenExpiredError") {

            try {

                const refreshToken =
                    req.cookies?.refreshToken;

                if (!refreshToken) {

                    res.status(401).json({
                        error: "Refresh token missing"
                    });

                    return;
                }

                // ✅ VERIFY REFRESH TOKEN
                const refreshPayload: any =
                    jwt.verify(
                        refreshToken,
                        process.env
                            .JWT_REFRESH_SECRET as string
                    );

                // ✅ GENERATE NEW ACCESS TOKEN
                const newAccessToken =
                    jwtService.generateAccessToken({
                        sub: refreshPayload.sub,
                        email: refreshPayload.email,
                        role: refreshPayload.role
                    });

                // ✅ SAVE NEW COOKIE
                res.cookie(
                    "accessToken",
                    newAccessToken,
                    {
                        httpOnly: true,
                        secure:
                            process.env.NODE_ENV
                            === "production",

                        sameSite: "strict",

                        maxAge:
                            15 * 60 * 1000
                    }
                );

                // ✅ SET USER
                req.user = {
                    sub: refreshPayload.sub,
                    email: refreshPayload.email,
                    role: refreshPayload.role
                };

                // ✅ CONTINUE REQUEST
                next();

            } catch {

                res.status(401).json({
                    error:
                        "Invalid refresh token"
                });

                return;
            }

            return;
        }

        res.status(401).json({
            error: "Invalid token"
        });
    }
}