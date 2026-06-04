// // import type { Request, Response, NextFunction } from "express";
// // import { JwtService } from "../../../security/jwt.service.js";

// // const jwtService = JwtService.create();

// // export function authMiddleware(
// //     req: Request,
// //     res: Response,
// //     next: NextFunction
// // ) {
// //     try {

// //         console.log("COOKIES =>", req.cookies);

// //         const token = req.cookies?.accessToken;

// //         if (!token) {
// //             return res.status(401).json({
// //                 error: "Unauthorized: missing token"
// //             });
// //         }

// //         let payload;

// //         try {
// //             payload = jwtService.verifyAccessToken<any>(token);
// //         } catch {
// //             return res.status(401).json({
// //                 error: "Invalid or expired token"
// //             });
// //         }

// //         if (!payload?.sub) {
// //             return res.status(401).json({
// //                 error: "Invalid token payload"
// //             });
// //         }

// //         req.user = {
// //             sub: String(payload.sub),
// //             email: String(payload.email ?? ""),
// //             role: String(payload.role ?? "user")
// //         };

// //         return next();

// //     } catch (error) {

// //         console.error("AUTH ERROR:", error);

// //         return res.status(500).json({
// //             error: "Internal auth error"
// //         });
// //     }
// // }

// import type {
//     Request,
//     Response,
//     NextFunction
// } from "express";

// import jwt from "jsonwebtoken";

// import { JwtService }
// from "../../../security/jwt.service.js";

// const jwtService = JwtService.create();

// export async function authMiddleware(
//     req: Request,
//     res: Response,
//     next: NextFunction
// ): Promise<void> {

//     try {

//         const accessToken =
//             req.cookies?.accessToken;

//         if (!accessToken) {

//             res.status(401).json({
//                 error: "Access token missing"
//             });

//             return;
//         }

//         // ✅ ACCESS TOKEN VALIDE
//         const payload =
//             jwtService.verifyAccessToken<any>(
//                 accessToken
//             );

//         req.user = {
//             sub: payload.sub,
//             email: payload.email,
//             role: payload.role
//         };

//         next();

//     } catch (error: any) {

//         // ✅ SI ACCESS TOKEN EXPIRE
//         if (error.name === "TokenExpiredError") {

//             try {

//                 const refreshToken =
//                     req.cookies?.refreshToken;

//                 if (!refreshToken) {

//                     res.status(401).json({
//                         error: "Refresh token missing"
//                     });

//                     return;
//                 }

//                 // ✅ VERIFY REFRESH TOKEN
//                 const refreshPayload: any =
//                     jwt.verify(
//                         refreshToken,
//                         process.env
//                             .JWT_REFRESH_SECRET as string
//                     );

//                 // ✅ GENERATE NEW ACCESS TOKEN
//                 const newAccessToken =
//                     jwtService.generateAccessToken({
//                         sub: refreshPayload.sub,
//                         email: refreshPayload.email,
//                         role: refreshPayload.role
//                     });

//                 // ✅ SAVE NEW COOKIE
//                 res.cookie(
//                     "accessToken",
//                     newAccessToken,
//                     {
//                         httpOnly: true,
//                         secure:
//                             process.env.NODE_ENV
//                             === "production",

//                         sameSite: "strict",

//                         maxAge:
//                             15 * 60 * 1000
//                     }
//                 );

//                 // ✅ SET USER
//                 req.user = {
//                     sub: refreshPayload.sub,
//                     email: refreshPayload.email,
//                     role: refreshPayload.role
//                 };

//                 // ✅ CONTINUE REQUEST
//                 next();

//             } catch {

//                 res.status(401).json({
//                     error:
//                         "Invalid refresh token"
//                 });

//                 return;
//             }

//             return;
//         }

//         res.status(401).json({
//             error: "Invalid token"
//         });
//     }
// }


// src/infrastructure/api/express/middlewares/auth.middleware.ts
import type { Request, Response, NextFunction } from "express";
import { JwtService } from "../../../security/jwt.service.js";
import type { RefreshTokenGateway } from "../../../../domain/gateways/refresh.gateway.js";
import { RefreshUsecase } from "../../../../usecases/auth_usecase/refresh.usecase.js";

const jwtService = JwtService.create();

export function authMiddleware(refreshTokenGateway: RefreshTokenGateway) {
    return async function(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            let accessToken = req.cookies?.accessToken;
            const refreshToken = req.cookies?.refreshToken;

            // ESSAYER L'ACCESS TOKEN D'ABORD
            if (accessToken) {
                try {
                    const payload = jwtService.verifyAccessToken<any>(accessToken);
                    (req as any).user = {
                        sub: payload.sub,
                        email: payload.email,
                        role: payload.role,
                        sid: payload.sid
                    };
                    return next();
                } catch (error: any) {
                    // Si le token est invalide (pas expiré), on bloque
                    if (error.name !== "TokenExpiredError") {
                        res.status(401).json({ error: "Invalid access token" });
                        return;
                    }
                    // Token expiré, on continue pour tenter le refresh
                }
            }

            // REFRESH TOKEN : tenter de rafraîchir
            if (!refreshToken) {
                res.status(401).json({ error: "No refresh token provided" });
                return;
            }

            try {
                const refreshUsecase = RefreshUsecase.create(jwtService, refreshTokenGateway);
                const { accessToken: newAccessToken, refreshToken: newRefreshToken } = 
                    await refreshUsecase.execute(refreshToken);

                // Mettre à jour les cookies
                res.cookie("accessToken", newAccessToken, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "strict" as const,
                    maxAge: 15 * 60 * 1000
                });

                res.cookie("refreshToken", newRefreshToken, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "strict" as const,
                    maxAge: 7 * 24 * 60 * 60 * 1000
                });

                // Décoder le nouveau token pour l'utiliser dans la requête
                const payload = jwtService.verifyAccessToken<any>(newAccessToken);
                (req as any).user = {
                    sub: payload.sub,
                    email: payload.email,
                    role: payload.role,
                    sid: payload.sid
                };

                // Ajouter un header pour informer le client que le token a été rafraîchi
                res.setHeader('X-Token-Refreshed', 'true');
                
                next();
            } catch (error: any) {
                // Nettoyer les cookies invalides
                res.clearCookie('accessToken');
                res.clearCookie('refreshToken');
                res.status(401).json({ error: error.message || "Refresh failed" });
            }
        } catch (error) {
            console.error("AUTH ERROR:", error);
            res.status(500).json({ error: "Internal auth error" });
        }
    };
}