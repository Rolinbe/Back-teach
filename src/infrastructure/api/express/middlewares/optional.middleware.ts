// src/infrastructure/api/express/middlewares/optional-auth.middleware.ts
import type { Request, Response, NextFunction, RequestHandler } from "express";
import { verify, JsonWebTokenError } from "jsonwebtoken";

export const optionalAuthMiddleware = (): RequestHandler => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            // Priorité à accessToken (ne pas utiliser refreshToken pour l'auth optionnelle)
            let token = req.cookies?.accessToken;

            if (!token && req.headers.authorization) {
                const authHeader = req.headers.authorization;
                if (authHeader.startsWith("Bearer ")) {
                    token = authHeader.substring(7);
                }
            }

            if (token) {
                try {
                    const decoded = verify(token, process.env.JWT_SECRET || "secret");
                    (req as any).user = decoded;
                } catch (err) {
                    if (err instanceof JsonWebTokenError) {
                        console.log("Optional auth: Invalid token", err.message);
                    }
                    // Continuer sans utilisateur
                }
            }
        } catch (error) {
            // Ignorer les erreurs, continuer sans authentification
        }

        next();
    };
};