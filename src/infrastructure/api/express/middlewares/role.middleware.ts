// src/infrastructure/api/express/middlewares/role.middleware.ts
import type { Request, Response, NextFunction, RequestHandler } from "express";

export function rbacMiddleware(allowedRoles: string[]): RequestHandler {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as any).user;

        if (!user) {
            res.status(401).json({ error: "Unauthorized: No user found" });
            return;
        }

        if (!allowedRoles.includes(user.role)) {
            res.status(403).json({ 
                error: "Forbidden: Insufficient permissions",
                requiredRoles: allowedRoles,
                userRole: user.role
            });
            return;
        }

        next();
    };
}