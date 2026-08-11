// src/infrastructure/api/express/middlewares/optional-auth.middleware.ts
import type { Request, Response, NextFunction, RequestHandler } from "express";
import fs from "fs";
import path from "path";
import { verify, JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";

// Les access tokens sont signés en RS256 (JwtService) avec la clé privée.
// On vérifie donc avec la clé publique correspondante.
const PUBLIC_KEY = fs.readFileSync(
  path.resolve("src/infrastructure/security/key/public.pem"),
);

export const optionalAuthMiddleware = (): RequestHandler => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // 1. Récupérer le token du cookie ou du header
      let token = req.cookies?.accessToken;

      if (!token && req.headers.authorization) {
        const authHeader = req.headers.authorization;
        if (authHeader.startsWith("Bearer ")) {
          token = authHeader.substring(7);
        }
      }

      // 2. Si un token est présent, essayer de le décoder
      if (token) {
        try {
          const decoded = verify(token, PUBLIC_KEY, { algorithms: ["RS256"] });
          (req as any).user = decoded;

          if (process.env.NODE_ENV === 'development') {
            console.log(`🔍 Optional auth - User: ${(req as any).user?.sub}`);
          }
        } catch (err) {
          // 3. Gérer les différents types d'erreurs
          if (err instanceof TokenExpiredError) {
            console.log("Optional auth: Token expiré");
          } else if (err instanceof JsonWebTokenError) {
            console.log("Optional auth: Token invalide -", err.message);
          } else {
            console.log("Optional auth: Erreur inconnue -", err);
          }
          // Continuer sans utilisateur
        }
      }
    } catch (error) {
      // Ignorer les erreurs, continuer sans authentification
      if (process.env.NODE_ENV === 'development') {
        console.warn("Optional auth error:", error);
      }
    }

    next();
  };
};
