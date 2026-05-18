import type {
    NextFunction,
    Request,
    Response
} from "express";

import { JwtService }
from "../../../security/jwt.service.js";

const jwtService =
    JwtService.create();

export async function authMiddleware(
    request: Request,
    response: Response,
    next: NextFunction
) {

    try {

        const token =
            request.cookies.accessToken;

        if(!token){

            response.status(401).json({
                error: "Unauthorized"
            });

            return;
        }

        const payload =
            jwtService
                .verifyAccessToken(token);

        request.user = payload;

        next();

    } catch {

        response.status(401).json({
            error: "Invalid token"
        });
    }
}