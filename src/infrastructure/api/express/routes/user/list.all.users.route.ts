// src/infrastructure/api/express/routes/user/list.all.users.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListAllUsersUseCase } from "../../../../../usecases/user_usecase/admin/list.all.users.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Liste de tous les utilisateurs (Admin)
 *     description: |
 *       Permet à un administrateur ou pédagogue de lister tous les utilisateurs,
 *       avec pagination, recherche et filtres par rôle/statut.
 *     tags:
 *       - Admin
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [ADMIN, PEDAGOGIQUE, FORMATEUR, MENTOR, ABONNE]
 *       - in: query
 *         name: statut
 *         schema:
 *           type: string
 *           enum: [ACTIF, SUSPENDU, BLOQUE, INACTIF]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Recherche sur nom, prénom, email
 *     responses:
 *       200:
 *         description: Liste récupérée avec succès
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 *       500:
 *         description: Erreur serveur
 */
export class ListAllUsersRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListAllUsersUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: ListAllUsersUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): ListAllUsersRoute {
    return new ListAllUsersRoute(
      "/admin/users",
      HttpMethod.GET,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN", "PEDAGOGIQUE"]),
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const adminId = (req as any).user?.sub;

        if (!adminId) {
          res.status(401).json({ success: false, error: "Non authentifié" });
          return;
        }

        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        if (page < 1) {
          res.status(400).json({ success: false, error: "La page doit être supérieure à 0" });
          return;
        }

        if (limit < 1 || limit > 100) {
          res.status(400).json({ success: false, error: "La limite doit être comprise entre 1 et 100" });
          return;
        }

        const role = req.query.role as string | undefined;
        const statut = req.query.statut as string | undefined;
        const volet = req.query.volet as string | undefined;
        const search = req.query.search as string | undefined;
        const sortBy = req.query.sortBy as
          | "createdAt" | "nom" | "email" | "role" | "derniereConnexion" | "updatedAt"
          | undefined;
        const sortOrder = req.query.sortOrder as "asc" | "desc" | undefined;

        const result = await this.usecase.execute(adminId, {
          page,
          limit,
          role,
          statut,
          volet,
          search,
          sortBy,
          sortOrder,
        });

        res.status(200).json({
          success: true,
          data: result,
        });
      } catch (error: any) {
        console.error("ListAllUsersRoute error:", error);

        if (error.message?.includes("non autorisé")) {
          res.status(403).json({ success: false, error: error.message });
          return;
        }

        res.status(500).json({
          success: false,
          error: error.message || "Erreur serveur",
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