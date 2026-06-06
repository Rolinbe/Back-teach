import type {
    Request,
    Response
} from "express";

import {
    LoginUsecase
} from "../../../../../usecases/auth_usecase/login.usecase.js";

import {
    HttpMethod,
    type Route
} from "../route.js";

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Log in 
 *     tags:
 *       - Users
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *
 *               email:
 *                 type: string
 *                 example: julio@gmail.com
 *
 *               password:
 *                 type: string
 *                 example: "123456"
 *
 *     responses:
 *       200:
 *         description: Login successful (sets cookies)
 *
 *     security: []
 */
export class LoginRoute
implements Route {

    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: LoginUsecase
    ) {}

    public static create(
        usecase: LoginUsecase
    ): LoginRoute {

        return new LoginRoute(
            "/auth/login",
            HttpMethod.POST,
            usecase
        );
    }

// login.route.ts
public getHandler() {
  return async (request: Request, response: Response): Promise<void> => {
    try {
      const { email, password } = request.body;
      
      const deviceInfo = request.headers['user-agent'] || null;
      const ipAddress = (request.ip || request.socket.remoteAddress) || null;

      const output = await this.usecase.execute({
        email,
        password,
        deviceInfo,
        ipAddress
      });

      // Configuration CORS pour cross-origin
      const isProduction = process.env.NODE_ENV === "production";
      const isCrossOrigin = process.env.FRONTEND_URL !== undefined; // Frontend sur autre domaine
      
      response.cookie("accessToken", output.accessToken, {
        httpOnly: true,
        secure: true, // MUST be true for sameSite: 'none'
        sameSite: isCrossOrigin ? "none" : "strict",
        maxAge: 15 * 60 * 1000,
        domain: process.env.COOKIE_DOMAIN || undefined, // Optionnel
      });

      response.cookie("refreshToken", output.refreshToken, {
        httpOnly: true,
        secure: true, // MUST be true for sameSite: 'none'
        sameSite: isCrossOrigin ? "none" : "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        domain: process.env.COOKIE_DOMAIN || undefined,
      });

      // Ajouter les headers CORS
      response.header('Access-Control-Allow-Credentials', 'true');
      response.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
      
      response.status(200).json({ message: "Login successful" });
    } catch(error: any) {
      response.status(401).json({ error: error.message });
    }
  };
}

    // public getHandler() {

    //     return async (
    //         request: Request,
    //         response: Response
    //     ): Promise<void> => {

    //         try {

    //             const {
    //                 email,
    //                 password
    //             } = request.body;

    //             const output =
    //                 await this.usecase.execute({
    //                     email,
    //                     password,
    //                 });

    //             // ACCESS TOKEN COOKIE

    //             response.cookie(
    //                 "accessToken",
    //                 output.accessToken,
    //                 {
    //                     httpOnly: true,

    //                     secure:
    //                         process.env.NODE_ENV
    //                         === "production",

    //                     sameSite:
    //                         "strict" as const,

    //                     maxAge:
    //                         15 * 60 * 1000,
    //                 }
    //             );

    //             // REFRESH TOKEN COOKIE

    //             response.cookie(
    //                 "refreshToken",
    //                 output.refreshToken,
    //                 {
    //                     httpOnly: true,

    //                     secure:
    //                         process.env.NODE_ENV
    //                         === "production",

    //                     sameSite:
    //                         "strict" as const,

    //                     maxAge:
    //                         7 * 24 * 60 * 60 * 1000,
    //                 }
    //             );

    //             response
    //                 .status(200)
    //                 .json({
    //                     message:
    //                         "Login successful"
    //                 });

    //         } catch(error: any) {

    //             response
    //                 .status(401)
    //                 .json({
    //                     error:
    //                         error.message
    //                 });
    //         }
    //     };
    // }

    public getPath(): string {

        return this.path;
    }

    public getMethod(): HttpMethod {

        return this.method;
    }
}