// src/infrastructure/api/express/middlewares/role.middleware.ts
import type { Request, Response, NextFunction, RequestHandler } from "express";

export function rbacMiddleware(allowedRoles: string[]): RequestHandler {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as any).user;

        // ✅ 1. Vérifier si l'utilisateur est authentifié
        if (!user) {
            res.status(401).json({
                success: false,
                message: "Authentification requise",
                code: "UNAUTHORIZED"
            });
            return;
        }

        // ✅ 2. Vérifier si l'utilisateur a le bon rôle
        if (!allowedRoles.includes(user.role)) {
            res.status(403).json({
                success: false,
                message: "Permissions insuffisantes",
                code: "FORBIDDEN",
                data: {
                    requiredRoles: allowedRoles,
                    userRole: user.role,
                    userId: user.sub
                }
            });
            return;
        }

        // ✅ 3. Ajouter les permissions utilisateur à la requête (optionnel)
        (req as any).permissions = {
            roles: allowedRoles,
            userRole: user.role
        };

        next();
    };
}

// ✅ 4. Helper pour créer des middlewares avec rôles spécifiques
export const roleMiddleware = {
    admin: rbacMiddleware(["ADMIN"]),
    mentor: rbacMiddleware(["ADMIN", "MENTOR", "FORMATEUR"]),
    premium: rbacMiddleware(["ADMIN", "MENTOR", "PREMIUM"]),
    all: rbacMiddleware(["ADMIN", "MENTOR", "FORMATEUR","ABONNE", "PREMIUM", "VIP"]),
};