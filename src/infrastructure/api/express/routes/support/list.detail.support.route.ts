// src/infrastructure/api/express/routes/support/detail.support.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { DetailSupportUseCase } from "../../../../../usecases/support_usecase/list.detail.support.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /supports/{id}:
 *   get:
 *     summary: Récupère les détails d'un support par son ID
 *     tags:
 *       - Supports
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: public
 *         schema:
 *           type: boolean
 *           default: false
 *       - in: query
 *         name: includeCours
 *         schema:
 *           type: boolean
 *           default: true
 *     responses:
 *       200:
 *         description: Détails du support
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 *       404:
 *         description: Support non trouvé
 */
export class DetailSupportRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DetailSupportUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new DetailSupportRoute("/supports/:id", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const isPublic = req.query.public === "true" || req.query.public === "1";
        const includeCours = req.query.includeCours !== "false";
        const user = (req as any).user;

        if (!id) {
          res.status(400).json({ error: "L'ID du support est requis" });
          return;
        }

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ error: "Format d'UUID invalide" });
          return;
        }

        // Mode public
        if (isPublic) {
          const support = await this.usecase.executePublic(id);
          res.status(200).json({ success: true, support });
          return;
        }

        // Mode authentifié
        if (!user) {
          res.status(401).json({ error: "Authentification requise" });
          return;
        }

        const userAccessLevel = user.accessLevel || "FREE";
        const accessCheck = await this.usecase.canAccess(id, userAccessLevel);

        if (!accessCheck.accessible) {
          res.status(403).json({ error: accessCheck.reason });
          return;
        }

        const support = await this.usecase.execute(id, {
          includeCours,
          includeModule: true,
          includeFormation: true,
          userId: user.sub,
          userAccessLevel,
        });

        res.status(200).json({ success: true, support });
      } catch (error: any) {
        if (error.message?.includes("requis") || error.message?.includes("invalide")) {
          res.status(400).json({ error: error.message });
          return;
        }
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message?.includes("Accès non autorisé")) {
          res.status(403).json({ error: error.message });
          return;
        }
        res.status(500).json({ error: error.message || "Erreur serveur" });
      }
    };
  }

  public getPath(): string { return this.path; }
  public getMethod(): HttpMethod { return this.method; }
}

/**
 * @swagger
 * /supports/{id}/stream-url:
 *   get:
 *     summary: Récupère l'URL sécurisée pour le streaming
 *     tags:
 *       - Supports
 *     security:
 *       - cookieAuth: []
 */
export class SupportStreamUrlRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: DetailSupportUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: DetailSupportUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new SupportStreamUrlRoute("/supports/:id/stream-url", HttpMethod.GET, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const user = (req as any).user;

        if (!id) {
          res.status(400).json({ error: "L'ID du support est requis" });
          return;
        }

        if (!user) {
          res.status(401).json({ error: "Authentification requise" });
          return;
        }

        const userAccessLevel = user.accessLevel || "FREE";
        const accessCheck = await this.usecase.canAccess(id, userAccessLevel);

        if (!accessCheck.accessible) {
          res.status(403).json({ error: accessCheck.reason });
          return;
        }

        const streamUrl = await this.usecase.getSecureStreamUrl(id);

        res.status(200).json({
          success: true,
          streamUrl,
          expiresIn: 3600,
        });
      } catch (error: any) {
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message?.includes("streamable")) {
          res.status(400).json({ error: error.message });
          return;
        }
        res.status(500).json({ error: error.message || "Erreur serveur" });
      }
    };
  }

  public getPath(): string { return this.path; }
  public getMethod(): HttpMethod { return this.method; }
}