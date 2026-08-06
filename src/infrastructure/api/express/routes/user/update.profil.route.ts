// src/infrastructure/api/express/routes/user/update.profil.route.ts

import type { Request, Response, RequestHandler } from "express";
import { HttpMethod, type Route } from "../route.js";
import { UpdateProfileUseCase } from "../../../../../usecases/user_usecase/update.profil.usecase.js";

import type { UpdateProfileInputDto } from "../../../../../usecases/user_usecase/update.profil.usecase.js";
import { CloudinaryValidator } from "../../../../media/cloudinary.validator.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

/**
 * @swagger
 * /user/me:
 *   patch:
 *     summary: Mettre à jour le profil de l'utilisateur connecté
 *     tags:
 *       - User
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nom:
 *                 type: string
 *                 description: Nom de famille
 *                 example: Dupont
 *               prenom:
 *                 type: string
 *                 description: Prénom
 *                 example: Jean
 *               pseudo:
 *                 type: string
 *                 nullable: true
 *                 description: Pseudo (unique)
 *                 example: jdupont
 *               telephone:
 *                 type: string
 *                 nullable: true
 *                 description: Numéro de téléphone
 *                 example: "+33612345678"
 *               bio:
 *                 type: string
 *                 nullable: true
 *                 description: Biographie
 *                 example: "Passionné de formation en ligne"
 *               adresse:
 *                 type: string
 *                 nullable: true
 *                 description: Adresse
 *                 example: "12 rue de Paris, 75001 Paris"
 *               dateNaissance:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *                 description: Date de naissance (YYYY-MM-DD)
 *                 example: "1990-01-15"
 *               photoUrl:
 *                 type: string
 *                 nullable: true
 *                 description: URL de la photo de profil (Cloudinary)
 *                 example: "https://res.cloudinary.com/..."
 *               currentPassword:
 *                 type: string
 *                 description: Mot de passe actuel (requis pour changer le mot de passe)
 *                 example: "oldPassword123"
 *               newPassword:
 *                 type: string
 *                 description: Nouveau mot de passe (minimum 6 caractères)
 *                 example: "newPassword123"
 *     responses:
 *       200:
 *         description: Profil mis à jour avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: "8f45d3b2-1a21-4c90-bf2d-48f5d8a2f521"
 *                 email:
 *                   type: string
 *                   example: "jean.dupont@email.com"
 *                 nom:
 *                   type: string
 *                   nullable: true
 *                   example: "Dupont"
 *                 prenom:
 *                   type: string
 *                   nullable: true
 *                   example: "Jean"
 *                 pseudo:
 *                   type: string
 *                   nullable: true
 *                   example: "jdupont"
 *                 telephone:
 *                   type: string
 *                   nullable: true
 *                   example: "+33612345678"
 *                 bio:
 *                   type: string
 *                   nullable: true
 *                   example: "Passionné de formation en ligne"
 *                 adresse:
 *                   type: string
 *                   nullable: true
 *                   example: "12 rue de Paris, 75001 Paris"
 *                 dateNaissance:
 *                   type: string
 *                   nullable: true
 *                   example: "1990-01-15T00:00:00.000Z"
 *                 photoUrl:
 *                   type: string
 *                   nullable: true
 *                   example: "https://res.cloudinary.com/..."
 *                 role:
 *                   type: string
 *                   example: "APPRENANT"
 *                 statut:
 *                   type: string
 *                   example: "ACTIF"
 *                 volet:
 *                   type: string
 *                   example: "BUSINESS"
 *                 niveauGlobal:
 *                   type: number
 *                   example: 0
 *                 noteMoyenne:
 *                   type: number
 *                   nullable: true
 *                   example: null
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00.000Z"
 *       400:
 *         description: Données invalides - Le mot de passe doit contenir au moins 6 caractères / Mot de passe actuel incorrect / Image invalide
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Utilisateur non trouvé
 *       409:
 *         description: Ce pseudo est déjà utilisé
 */
export class UpdateProfileRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: UpdateProfileUseCase,
        private readonly refreshTokenGateway: RefreshTokenGateway
    ) {}

    public static create(
        usecase: UpdateProfileUseCase,
        refreshTokenGateway: RefreshTokenGateway
    ): UpdateProfileRoute {
        return new UpdateProfileRoute(
            "/user/me",
            HttpMethod.PATCH,
            usecase,
            refreshTokenGateway
        );
    }

    public getMiddlewares(): RequestHandler[] {
        return [
            authMiddleware(this.refreshTokenGateway),
        ];
    }

    public getHandler() {
        return async (request: Request, response: Response): Promise<void> => {
            // ✅ Créer une copie du body
            const body = { ...request.body };
            
            // ✅ Construire l'input sans photoUrl pour l'instant
            const input: UpdateProfileInputDto = {
                userId: (request as any).user?.sub,
            };

            // ✅ Ajouter les propriétés une par une pour contrôler les types
            if (body.email !== undefined) input.email = body.email;
            if (body.nom !== undefined) input.nom = body.nom;
            if (body.prenom !== undefined) input.prenom = body.prenom;
            if (body.pseudo !== undefined) input.pseudo = body.pseudo;
            if (body.telephone !== undefined) input.telephone = body.telephone;
            if (body.bio !== undefined) input.bio = body.bio;
            if (body.adresse !== undefined) input.adresse = body.adresse;
            if (body.dateNaissance !== undefined) input.dateNaissance = body.dateNaissance;
            if (body.currentPassword !== undefined) input.currentPassword = body.currentPassword;
            if (body.newPassword !== undefined) input.newPassword = body.newPassword;

            // ✅ Gérer photoUrl séparément
            if (body.photoUrl !== undefined) {
                if (body.photoUrl === null || body.photoUrl === "") {
                    // Ne pas inclure la propriété
                } else {
                    try {
                        const validatedUrl = await CloudinaryValidator.validateImage(
                            body.photoUrl,
                            false
                        );
                        if (validatedUrl !== null) {
                            input.photoUrl = validatedUrl;
                        }
                    } catch (error: any) {
                        response.status(400).json({
                            error: `Image de profil invalide: ${error.message || "URL non valide"}`
                        });
                        return;
                    }
                }
            }

            try {
                // ✅ Vérifier que l'utilisateur est authentifié
                if (!input.userId) {
                    response.status(401).json({
                        error: "Non authentifié"
                    });
                    return;
                }

                // ✅ Valider la date de naissance
                if (input.dateNaissance !== undefined) {
                    const date = new Date(input.dateNaissance);
                    if (isNaN(date.getTime())) {
                        response.status(400).json({
                            error: "Format de date invalide. Utilisez YYYY-MM-DD"
                        });
                        return;
                    }
                }

                // ✅ Valider les champs
                if (input.newPassword && input.newPassword.length < 6) {
                    response.status(400).json({
                        error: "Le mot de passe doit contenir au moins 6 caractères"
                    });
                    return;
                }

                if (input.newPassword && !input.currentPassword) {
                    response.status(400).json({
                        error: "Le mot de passe actuel est requis pour changer le mot de passe"
                    });
                    return;
                }

                const output = await this.usecase.execute(input);

                response.status(200).json(output);
            } catch (error: any) {
                console.error("❌ [UpdateProfileRoute] Erreur:", error);

                // ✅ Gestion des erreurs spécifiques
                if (error.message === "Utilisateur non trouvé") {
                    response.status(404).json({
                        error: error.message
                    });
                    return;
                }

                if (error.message === "Ce pseudo est déjà utilisé") {
                    response.status(409).json({
                        error: error.message
                    });
                    return;
                }

                if (error.message === "Cet email est déjà utilisé") {
                    response.status(409).json({
                        error: error.message
                    });
                    return;
                }

                if (error.message === "Format d'email invalide") {
                    response.status(400).json({
                        error: error.message
                    });
                    return;
                }

                if (error.message === "Mot de passe actuel incorrect") {
                    response.status(400).json({
                        error: error.message
                    });
                    return;
                }

                if (error.message === "Service de hashage non disponible") {
                    response.status(500).json({
                        error: "Erreur interne du serveur"
                    });
                    return;
                }

                response.status(400).json({
                    error: error.message || "Erreur lors de la mise à jour du profil"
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