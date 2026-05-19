import type { JwtPayload } from "jsonwebtoken";

declare global {
    namespace Express {
        interface Request {
            user?: {
                sub: string;
                email: string;
                role: string;
            };
        }
    }
}

export {};