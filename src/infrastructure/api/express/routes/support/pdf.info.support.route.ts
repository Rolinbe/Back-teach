// src/infrastructure/api/express/routes/support/pdf.info.support.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { cloudinary } from "../../../../storage/cloudinary.service.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import type { SupportGateway } from "../../../../../domain/gateways/support.gateway.js";

/**
 * @swagger
 * /supports/{id}/pdf-info:
 *   get:
 *     summary: Récupère le nombre de pages d'un support PDF (via Cloudinary)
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
 *         description: ID unique du support
 *     responses:
 *       200:
 *         description: Informations PDF récupérées
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     supportId:
 *                       type: string
 *                     pageCount:
 *                       type: integer
 *                     urlFichier:
 *                       type: string
 *       400:
 *         description: Le support n'est pas un PDF ou ID invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 *       404:
 *         description: Support non trouvé
 */
export class SupportPdfInfoRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly supportGateway: SupportGateway,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    supportGateway: SupportGateway,
    refreshTokenGateway: RefreshTokenGateway
  ): SupportPdfInfoRoute {
    return new SupportPdfInfoRoute(
      "/supports/:id/pdf-info",
      HttpMethod.GET,
      supportGateway,
      refreshTokenGateway
    );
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
          res.status(400).json({ success: false, error: "L'ID du support est requis" });
          return;
        }

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
          res.status(400).json({ success: false, error: "Format d'UUID invalide" });
          return;
        }

        if (!user || !user.sub) {
          res.status(401).json({ success: false, error: "Authentification requise" });
          return;
        }

        const support = await this.supportGateway.findById(id);
        if (!support) {
          res.status(404).json({ success: false, error: "Support non trouvé" });
          return;
        }

        if (support.type !== "PDF") {
          res.status(400).json({
            success: false,
            error: "Ce support n'est pas un PDF",
          });
          return;
        }

        const userAccessLevel = "VIP";
        const isStaff =
          user.role === "ADMIN" ||
          user.role === "FORMATEUR" ||
          user.role === "MENTOR" ||
          user.role === "PEDAGOGIQUE";

        if (!isStaff && !support.canAccess(userAccessLevel)) {
          res.status(403).json({
            success: false,
            error: "Accès non autorisé à ce support",
          });
          return;
        }

        // Extraction du public_id Cloudinary à partir de l'URL du fichier
        const urlMatch = support.urlFichier.match(/\/upload\/(?:v\d+\/)?([^?#]+?)\.\w+$/i);
        if (!urlMatch) {
          res.status(400).json({
            success: false,
            error: "Impossible d'analyser l'URL du fichier",
          });
          return;
        }
        const publicId = urlMatch[1]!;

        const resource = (await cloudinary.api.resource(publicId, { pages: true })) as any;
        const pageCount =
          typeof resource?.pages === "number" && resource.pages > 0 ? resource.pages : 1;

        res.status(200).json({
          success: true,
          data: {
            supportId: support.id,
            pageCount,
            urlFichier: support.urlFichier,
          },
        });
      } catch (error: any) {
        console.error("SupportPdfInfoRoute error:", error);

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ success: false, error: error.message });
          return;
        }

        res.status(502).json({
          success: false,
          error: "Impossible de récupérer les informations du PDF",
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
