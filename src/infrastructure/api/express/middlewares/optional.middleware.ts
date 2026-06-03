// src/interfaces/http/middlewares/optional-auth.middleware.ts

import type { Request, Response, NextFunction } from "express";
import { verify } from "jsonwebtoken";

export const optionalAuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Récupération du token depuis le cookie ou le header Authorization
    let token = req.cookies?.session || req.cookies?.token;

    if (!token && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      }
    }

    if (token) {
      try {
        const decoded = verify(token, process.env.JWT_SECRET || "secret");
        req.user = decoded;
      } catch (err) {
        // Token invalide, mais on continue sans utilisateur
        // Ne pas bloquer la requête
      }
    }
  } catch (error) {
    // Ignorer les erreurs d'authentification
  }

  next();
};