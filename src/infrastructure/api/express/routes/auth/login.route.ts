// src/infrastructure/api/express/routes/auth/login.route.ts
import type { Request, Response } from "express";
import { LoginUsecase } from "../../../../../usecases/auth_usecase/login.usecase.js";
import { HttpMethod, type Route } from "../route.js";

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Log in 
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: julio@gmail.com
 *               password:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Login successful (sets cookies)
 *     security: []
 */
export class LoginRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: LoginUsecase
    ) {}

    public static create(usecase: LoginUsecase): LoginRoute {
        return new LoginRoute("/auth/login", HttpMethod.POST, usecase);
    }

    public getHandler() {
        return async (request: Request, response: Response): Promise<void> => {
            try {
                const { email, password } = request.body;
                
                const deviceInfo = request.headers['user-agent'] || null;
                const ipAddress = (request.ip || request.socket.remoteAddress) || null;

                // ✅ Exécuter le usecase de login
                const output = await this.usecase.execute({
                    email,
                    password,
                    deviceInfo,
                    ipAddress
                });

                // ✅ Configuration des cookies
                const isProduction = process.env.NODE_ENV === 'production';
                const sameSiteValue = isProduction ? 'strict' : 'lax';
                
                // ✅ Access Token (15min)
                response.cookie("accessToken", output.accessToken, {
                    httpOnly: true,
                    secure: isProduction,
                    sameSite: sameSiteValue as "strict" | "lax",
                    maxAge: 15 * 60 * 1000,
                    path: '/',
                    domain: isProduction ? process.env.COOKIE_DOMAIN : undefined,
                });

                // ✅ Refresh Token (7 jours)
                response.cookie("refreshToken", output.refreshToken, {
                    httpOnly: true,
                    secure: isProduction,
                    sameSite: sameSiteValue as "strict" | "lax",
                    maxAge: 7 * 24 * 60 * 60 * 1000,
                    path: '/',
                    domain: isProduction ? process.env.COOKIE_DOMAIN : undefined,
                });

                // ✅ Headers CORS
                response.header('Access-Control-Allow-Credentials', 'true');
                if (process.env.FRONTEND_URL) {
                    response.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL);
                }

                // ✅ Réponse SANS user (Option 1)
                response.status(200).json({ 
                    success: true,
                    message: "Login successful",
                    data: {
                        accessToken: output.accessToken,
                        refreshToken: output.refreshToken
                    }
                });
            } catch(error: any) {
                console.error("❌ Login error:", error);
                response.status(401).json({ 
                    success: false,
                    error: error.message || "Email ou mot de passe invalide" 
                });
            }
        };
    }

    public getPath(): string {
        return this.path;
    }

    public getMethod(): HttpMethod {
        return this.method;
    }
}