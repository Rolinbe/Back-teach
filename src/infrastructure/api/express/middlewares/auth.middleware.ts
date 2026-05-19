import type {
    Request,
    Response,
    NextFunction
} from "express";

import { JwtService } from "../../../security/jwt.service.js";

const jwtService = JwtService.create();

export function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {

        const token = req.cookies?.accessToken;

        if (!token) {
            return res.status(401).json({
                error: "Unauthorized"
            });
        }

        const payload =
            jwtService.verifyAccessToken<any>(token);

        if (!payload?.sub) {
            return res.status(401).json({
                error: "Invalid token payload"
            });
        }

        req.user = {
            sub: payload.sub,
            email: payload.email,
            role: payload.role
        };

        next();

    } catch (error: any) {

        return res.status(401).json({
            error: "Invalid or expired token"
        });
    }
}