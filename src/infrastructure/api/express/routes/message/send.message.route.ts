// src/infrastructure/api/express/routes/message/send.message.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { SendMessageUseCase } from "../../../../../usecases/message_usecase/send.message.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class SendMessageRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: SendMessageUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: SendMessageUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): SendMessageRoute {
    return new SendMessageRoute("/messages", HttpMethod.POST, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const user = (req as any).user;
        if (!user?.sub) {
          res.status(401).json({ error: "Non authentifié" });
          return;
        }

        const { receiverId, contenu } = req.body ?? {};
        if (!receiverId) {
          res.status(400).json({ error: "Le destinataire (receiverId) est requis" });
          return;
        }
        if (!contenu || String(contenu).trim().length === 0) {
          res.status(400).json({ error: "Le contenu du message est requis" });
          return;
        }

        const result = await this.usecase.execute(user.sub, receiverId, String(contenu).trim());
        res.status(201).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [SendMessageRoute] Erreur:", error.message);
        if (error.message?.includes("n'existe pas")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de l'envoi du message" });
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
