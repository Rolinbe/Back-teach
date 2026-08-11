// src/infrastructure/api/express/routes/certificat/qr.certificat.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { QrCertificatUseCase } from "../../../../../usecases/certificat_usecase/qr.certificat.usecase.js";

export class QrCertificatRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: QrCertificatUseCase
  ) {}

  public static create(usecase: QrCertificatUseCase): QrCertificatRoute {
    return new QrCertificatRoute("/certificats/qr/:code", HttpMethod.GET, usecase);
  }

  public getMiddlewares(): RequestHandler[] {
    return [];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { code } = req.params;
        if (!code) {
          res.status(400).json({ error: "Le paramètre code est requis" });
          return;
        }

        const result = await this.usecase.execute(code);
        res.setHeader("Content-Type", result.contentType);
        res.setHeader("Cache-Control", "public, max-age=86400");
        res.send(result.buffer);
      } catch (error: any) {
        console.error("❌ [QrCertificatRoute] Erreur:", error?.message);
        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message || "Erreur lors de la génération du QR code" });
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
