// src/infrastructure/api/express/routes/auth/login.route.ts
import type { Request, Response } from "express";
import { LoginUsecase } from "../../../../../usecases/auth_usecase/login.usecase.js";
import { HttpMethod, type Route } from "../route.js";
import type { AuditService } from "../../../../../usecases/audit_usecase/audit.service.js";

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
    private readonly usecase: LoginUsecase,
    private readonly auditService?: AuditService
  ) {}

  public static create(usecase: LoginUsecase, auditService?: AuditService): LoginRoute {
    return new LoginRoute("/auth/login", HttpMethod.POST, usecase, auditService);
  }

  public getHandler() {
    return async (request: Request, response: Response): Promise<void> => {
      try {
        const { email, password } = request.body;

        if (!email || !password) {
          response.status(400).json({
            success: false,
            error: "Email et mot de passe requis",
          });
          return;
        }

        const deviceInfo = request.headers["user-agent"] || null;
        const ipAddress = (request.ip || request.socket.remoteAddress) || null;

        const output = await this.usecase.execute({
          email,
          password,
          deviceInfo,
          ipAddress,
        });

        const isProduction = process.env.NODE_ENV === "production";
        const sameSite = isProduction ? "strict" : "lax";
        const domain = isProduction ? process.env.COOKIE_DOMAIN : undefined;

        // ✅ Access Token (15 minutes)
        response.cookie("accessToken", output.accessToken, {
          httpOnly: true,
          secure: isProduction,
          sameSite: sameSite as "strict" | "lax",
          maxAge: 15 * 60 * 1000,
          path: "/",
          domain,
        });

        // ✅ Refresh Token (7 jours)
        response.cookie("refreshToken", output.refreshToken, {
          httpOnly: true,
          secure: isProduction,
          sameSite: sameSite as "strict" | "lax",
          maxAge: 7 * 24 * 60 * 60 * 1000,
          path: "/",
          domain,
        });

        // ✅ User Role pour le middleware
        response.cookie("userRole", output.user.role, {
          httpOnly: true,
          secure: isProduction,
          sameSite: sameSite as "strict" | "lax",
          maxAge: 7 * 24 * 60 * 60 * 1000,
          path: "/",
          domain,
        });

        // ✅ Réponse
            response.status(200).json({
              success: true,
              message: "Connexion réussie",
              data: {
                user: {
                  id: output.user.id,
                  email: output.user.email,
                  role: output.user.role,
                  statut: output.user.statut,
                  volet: output.user.volet,
                  nom: output.user.nom,
                  prenom: output.user.prenom,
                  photoUrl: output.user.photoUrl ?? null,
                },
                accessToken: output.accessToken,
                refreshToken: output.refreshToken,
                sessionId: output.sessionId,
              },
            });

            void this.auditService?.log({
              userId: output.user.id,
              action: "LOGIN",
              cible: "user:" + output.user.id,
              ip: ipAddress,
              details: { email: output.user.email, sessionId: output.sessionId },
            });
      } catch (error: any) {
        console.error("❌ Login error:", error);
        response.status(401).json({
          success: false,
          error: error.message || "Email ou mot de passe invalide",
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