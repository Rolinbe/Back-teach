// src/infrastructure/api/express/routes/user/delete.user.route.ts

import type { Request, Response, RequestHandler } from "express";
import { HttpMethod, type Route } from "../route.js";
import { DeleteUserUseCase } from "../../../../../usecases/user_usecase/admin/delete.user.usecase.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";

/**
 * @swagger
 * /admin/users/{userId}:
 *   delete:
 *     summary: Supprimer un utilisateur (Admin)
 *     tags:
 *       - Admin
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de l'utilisateur à supprimer
 *     responses:
 *       200:
 *         description: Utilisateur supprimé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Utilisateur supprimé avec succès"
 *       400:
 *         description: Requête invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès refusé - Admin requis
 *       404:
 *         description: Utilisateur non trouvé
 *       409:
 *         description: Vous ne pouvez pas supprimer votre propre compte
 */
export class DeleteUserRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: DeleteUserUseCase,
        private readonly refreshTokenGateway: RefreshTokenGateway
    ) {}

    public static create(
        usecase: DeleteUserUseCase,
        refreshTokenGateway: RefreshTokenGateway
    ): DeleteUserRoute {
        return new DeleteUserRoute(
            "/admin/users/:userId",
            HttpMethod.DELETE,
            usecase,
            refreshTokenGateway
        );
    }

    public getMiddlewares(): RequestHandler[] {
        return [
            authMiddleware(this.refreshTokenGateway),
            rbacMiddleware(['ADMIN']),
        ];
    }

    public getHandler() {
        return async (request: Request, response: Response): Promise<void> => {
            // ✅ Récupérer l'utilisateur admin connecté
            const adminUser = (request as any).user;
            
            // ✅ Log pour debug
            console.log("🔍 [DeleteUserRoute] adminUser:", adminUser);
            console.log("🔍 [DeleteUserRoute] userId param:", request.params.userId);
            
            // ✅ Vérifier que l'admin est authentifié
            const adminId = adminUser?.id || adminUser?.sub || adminUser?.userId || null;
            
            if (!adminId) {
                console.error("❌ [DeleteUserRoute] Admin non authentifié");
                response.status(401).json({
                    error: "Non authentifié"
                });
                return;
            }

            // ✅ Vérifier que l'admin a le rôle ADMIN
            if (adminUser?.role !== "ADMIN") {
                console.error("❌ [DeleteUserRoute] Utilisateur non admin:", adminUser?.role);
                response.status(403).json({
                    error: "Accès refusé. Droits administrateur requis."
                });
                return;
            }

            // ✅ Récupérer l'ID de l'utilisateur à supprimer
            const { userId } = request.params;
            
            if (!userId) {
                response.status(400).json({
                    error: "ID utilisateur requis"
                });
                return;
            }

            // ✅ Validation de l'ID
            if (typeof userId !== 'string' || userId.trim().length === 0) {
                response.status(400).json({
                    error: "ID utilisateur invalide"
                });
                return;
            }

            // ✅ Vérifier que l'admin ne supprime pas son propre compte
            if (userId === adminId) {
                console.warn("⚠️ [DeleteUserRoute] Tentative de suppression de son propre compte");
                response.status(409).json({
                    error: "Vous ne pouvez pas supprimer votre propre compte"
                });
                return;
            }

            try {
                console.log(`📤 [DeleteUserRoute] Suppression de l'utilisateur: ${userId} par l'admin: ${adminId}`);

                // ✅ Exécuter le usecase
                await this.usecase.execute({
                    userId: userId,
                    adminId: adminId,
                });

                console.log(`✅ [DeleteUserRoute] Utilisateur ${userId} supprimé avec succès`);

                response.status(200).json({
                    success: true,
                    message: "Utilisateur supprimé avec succès",
                    data: {
                        userId: userId,
                        deletedAt: new Date().toISOString()
                    }
                });
            } catch (error: any) {
                console.error("❌ [DeleteUserRoute] Erreur:", error);

                // ✅ Gestion des erreurs spécifiques
                if (error.message === "Seul un administrateur peut supprimer un utilisateur") {
                    response.status(403).json({
                        error: error.message
                    });
                    return;
                }

                if (error.message === "Utilisateur non trouvé") {
                    response.status(404).json({
                        error: error.message
                    });
                    return;
                }

                if (error.message === "Vous ne pouvez pas supprimer votre propre compte") {
                    response.status(409).json({
                        error: error.message
                    });
                    return;
                }

                // Erreur générique
                response.status(400).json({
                    error: error.message || "Erreur lors de la suppression de l'utilisateur"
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