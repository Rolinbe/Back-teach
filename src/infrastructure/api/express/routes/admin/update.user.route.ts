// src/infrastructure/api/express/routes/user/update.user.route.ts

import type { Request, Response, RequestHandler } from "express";
import { HttpMethod, type Route } from "../route.js";
import { UpdateUserUseCase } from "../../../../../usecases/user_usecase/admin/update.user.usecase.js";
import type { UpdateUserInputDto } from "../../../../../usecases/user_usecase/admin/update.user.usecase.js";
import { CloudinaryValidator } from "../../../../media/cloudinary.validator.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";

/**
 * @swagger
 * /admin/users/{userId}:
 *   patch:
 *     summary: Mettre à jour un utilisateur (Admin)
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
 *         description: ID de l'utilisateur à modifier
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
 *               role:
 *                 type: string
 *                 enum: [ADMIN, MENTOR, PEDAGOGIQUE, FORMATEUR, APPRENANT]
 *                 description: Rôle de l'utilisateur
 *                 example: "MENTOR"
 *               statut:
 *                 type: string
 *                 enum: [ACTIF, INACTIF, SUSPENDU]
 *                 description: Statut du compte
 *                 example: "ACTIF"
 *               volet:
 *                 type: string
 *                 enum: [BUSINESS, FREELANCE]
 *                 description: Volet de l'utilisateur
 *                 example: "BUSINESS"
 *               niveauGlobal:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 100
 *                 description: Niveau global de l'utilisateur
 *                 example: 75
 *               newPassword:
 *                 type: string
 *                 description: Nouveau mot de passe (minimum 6 caractères)
 *                 example: "newPassword123"
 *     responses:
 *       200:
 *         description: Utilisateur mis à jour avec succès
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
 *                   example: "MENTOR"
 *                 statut:
 *                   type: string
 *                   example: "ACTIF"
 *                 volet:
 *                   type: string
 *                   example: "BUSINESS"
 *                 niveauGlobal:
 *                   type: number
 *                   example: 75
 *                 noteMoyenne:
 *                   type: number
 *                   nullable: true
 *                   example: 4.5
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00.000Z"
 *       400:
 *         description: Données invalides - Le mot de passe doit contenir au moins 6 caractères / Image invalide
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès refusé - Admin requis
 *       404:
 *         description: Utilisateur non trouvé
 *       409:
 *         description: Ce pseudo est déjà utilisé
 */
export class UpdateUserRoute implements Route {
    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: UpdateUserUseCase,
        private readonly refreshTokenGateway: RefreshTokenGateway
    ) {}

    public static create(
        usecase: UpdateUserUseCase,
        refreshTokenGateway: RefreshTokenGateway
    ): UpdateUserRoute {
        return new UpdateUserRoute(
            "/admin/users/:userId",
            HttpMethod.PATCH,
            usecase,
            refreshTokenGateway
        );
    }

    public getMiddlewares(): RequestHandler[] {
        return [
            authMiddleware(this.refreshTokenGateway),
            rbacMiddleware(['ADMIN'])
        ];
    }

    public getHandler() {
        return async (request: Request, response: Response): Promise<void> => {
            // ✅ Récupérer l'utilisateur admin connecté
            const adminUser = (request as any).user;
            
            // ✅ Log pour debug
            console.log("🔍 [UpdateUserRoute] adminUser:", adminUser);
            console.log("🔍 [UpdateUserRoute] userId param:", request.params.userId);
            console.log("🔍 [UpdateUserRoute] body:", request.body);
            
            // ✅ Vérifier que l'admin est authentifié
            const adminId = adminUser?.id || adminUser?.sub || adminUser?.userId || null;
            
            if (!adminId) {
                console.error("❌ [UpdateUserRoute] Admin non authentifié");
                response.status(401).json({
                    error: "Non authentifié"
                });
                return;
            }

            // ✅ Vérifier que l'admin a le rôle ADMIN
            if (adminUser?.role !== "ADMIN") {
                console.error("❌ [UpdateUserRoute] Utilisateur non admin:", adminUser?.role);
                response.status(403).json({
                    error: "Accès refusé. Droits administrateur requis."
                });
                return;
            }

            // ✅ Récupérer l'ID de l'utilisateur à modifier
            const { userId } = request.params;
            
            if (!userId) {
                response.status(400).json({
                    error: "ID utilisateur requis"
                });
                return;
            }

            // ✅ Vérifier que l'admin ne modifie pas son propre compte via cette route
            if (userId === adminId) {
                response.status(403).json({
                    error: "Utilisez /user/me pour modifier votre propre profil"
                });
                return;
            }

            // ✅ Créer une copie du body
            const body = { ...request.body };
            
            // ✅ Construire l'input
            const input: UpdateUserInputDto = {
                userId: userId,
                adminId: adminId,
            };

            // ✅ Ajouter les propriétés une par une avec validation
            if (body.nom !== undefined) {
                if (typeof body.nom !== 'string' || body.nom.trim().length === 0) {
                    response.status(400).json({
                        error: "Le nom doit être une chaîne non vide"
                    });
                    return;
                }
                input.nom = body.nom.trim();
            }

            if (body.prenom !== undefined) {
                if (typeof body.prenom !== 'string' || body.prenom.trim().length === 0) {
                    response.status(400).json({
                        error: "Le prénom doit être une chaîne non vide"
                    });
                    return;
                }
                input.prenom = body.prenom.trim();
            }

            if (body.pseudo !== undefined) {
                if (body.pseudo === null || body.pseudo === "") {
                    input.pseudo = null;
                } else if (typeof body.pseudo === 'string') {
                    if (body.pseudo.trim().length < 3) {
                        response.status(400).json({
                            error: "Le pseudo doit contenir au moins 3 caractères"
                        });
                        return;
                    }
                    input.pseudo = body.pseudo.trim();
                } else {
                    response.status(400).json({
                        error: "Le pseudo doit être une chaîne de caractères"
                    });
                    return;
                }
            }

            if (body.telephone !== undefined) {
                if (body.telephone === null || body.telephone === "") {
                    input.telephone = null;
                } else if (typeof body.telephone === 'string') {
                    // Validation simple du téléphone
                    const phoneRegex = /^(\+[\d]{1,3}[\s]?)?[\d\s]{8,15}$/;
                    if (!phoneRegex.test(body.telephone.trim())) {
                        response.status(400).json({
                            error: "Format de téléphone invalide"
                        });
                        return;
                    }
                    input.telephone = body.telephone.trim();
                } else {
                    response.status(400).json({
                        error: "Le téléphone doit être une chaîne de caractères"
                    });
                    return;
                }
            }

            if (body.bio !== undefined) {
                if (body.bio === null || body.bio === "") {
                    input.bio = null;
                } else if (typeof body.bio === 'string') {
                    if (body.bio.length > 500) {
                        response.status(400).json({
                            error: "La bio ne doit pas dépasser 500 caractères"
                        });
                        return;
                    }
                    input.bio = body.bio.trim();
                } else {
                    response.status(400).json({
                        error: "La bio doit être une chaîne de caractères"
                    });
                    return;
                }
            }

            if (body.adresse !== undefined) {
                if (body.adresse === null || body.adresse === "") {
                    input.adresse = null;
                } else if (typeof body.adresse === 'string') {
                    input.adresse = body.adresse.trim();
                } else {
                    response.status(400).json({
                        error: "L'adresse doit être une chaîne de caractères"
                    });
                    return;
                }
            }

            if (body.dateNaissance !== undefined) {
                if (body.dateNaissance === null || body.dateNaissance === "") {
                    input.dateNaissance = null;
                } else if (typeof body.dateNaissance === 'string') {
                    const date = new Date(body.dateNaissance);
                    if (isNaN(date.getTime())) {
                        response.status(400).json({
                            error: "Format de date invalide. Utilisez YYYY-MM-DD"
                        });
                        return;
                    }
                    // Vérifier l'âge minimum (18 ans)
                    const today = new Date();
                    let age = today.getFullYear() - date.getFullYear();
                    const m = today.getMonth() - date.getMonth();
                    if (m < 0 || (m === 0 && today.getDate() < date.getDate())) {
                        age--;
                    }
                    if (age < 18) {
                        response.status(400).json({
                            error: "L'utilisateur doit avoir au moins 18 ans"
                        });
                        return;
                    }
                    input.dateNaissance = body.dateNaissance;
                } else {
                    response.status(400).json({
                        error: "La date de naissance doit être une chaîne de caractères"
                    });
                    return;
                }
            }

            // ✅ Gérer photoUrl séparément avec validation Cloudinary
            if (body.photoUrl !== undefined) {
                if (body.photoUrl === null || body.photoUrl === "") {
                    input.photoUrl = null;
                } else if (typeof body.photoUrl === 'string') {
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
                } else {
                    response.status(400).json({
                        error: "La photoUrl doit être une chaîne de caractères"
                    });
                    return;
                }
            }

    

            // ✅ Validation du rôle
            if (body.role !== undefined) {
                const validRoles = ["ADMIN", "PEDAGOGIQUE", "FORMATEUR", "MENTOR", "ABONNE"];
                if (!validRoles.includes(body.role)) {
                    response.status(400).json({
                        error: `Rôle invalide. Valeurs acceptées: ${validRoles.join(", ")}`
                    });
                    return;
                }
                input.role = body.role;
            }

            // ✅ Validation du statut
            if (body.statut !== undefined) {
                const validStatus = ["ACTIF", "INACTIF", "SUSPENDU"];
                if (!validStatus.includes(body.statut)) {
                    response.status(400).json({
                        error: `Statut invalide. Valeurs acceptées: ${validStatus.join(", ")}`
                    });
                    return;
                }
                input.statut = body.statut;
            }

            // ✅ Validation du volet
            if (body.volet !== undefined) {
                const validVolets = ["BUSINESS", "FREELANCE"];
                if (!validVolets.includes(body.volet)) {
                    response.status(400).json({
                        error: `Volet invalide. Valeurs acceptées: ${validVolets.join(", ")}`
                    });
                    return;
                }
                input.volet = body.volet;
            }

            // ✅ Validation du niveau global
            if (body.niveauGlobal !== undefined) {
                if (typeof body.niveauGlobal !== 'number') {
                    response.status(400).json({
                        error: "Le niveau global doit être un nombre"
                    });
                    return;
                }
                if (body.niveauGlobal < 0 || body.niveauGlobal > 100) {
                    response.status(400).json({
                        error: "Le niveau global doit être compris entre 0 et 100"
                    });
                    return;
                }
                input.niveauGlobal = body.niveauGlobal;
            }

            // ✅ Validation du nouveau mot de passe
            if (body.newPassword !== undefined) {
                if (typeof body.newPassword !== 'string') {
                    response.status(400).json({
                        error: "Le mot de passe doit être une chaîne de caractères"
                    });
                    return;
                }
                if (body.newPassword.length < 6) {
                    response.status(400).json({
                        error: "Le mot de passe doit contenir au moins 6 caractères"
                    });
                    return;
                }
                if (body.newPassword.length > 72) {
                    response.status(400).json({
                        error: "Le mot de passe ne doit pas dépasser 72 caractères"
                    });
                    return;
                }
                input.newPassword = body.newPassword;
            }

            try {
                console.log("📤 [UpdateUserRoute] Exécution du usecase avec:", {
                    userId: input.userId,
                    adminId: input.adminId,
                    hasUpdates: Object.keys(input).length > 2
                });

                const output = await this.usecase.execute(input);

                console.log("✅ [UpdateUserRoute] Utilisateur mis à jour avec succès:", output.id);

                response.status(200).json({
                    success: true,
                    message: "Utilisateur mis à jour avec succès",
                    data: output
                });
            } catch (error: any) {
                console.error("❌ [UpdateUserRoute] Erreur:", error);

                // ✅ Gestion des erreurs spécifiques
                if (error.message === "Admin non trouvé") {
                    response.status(404).json({
                        error: error.message
                    });
                    return;
                }

                if (error.message === "Accès refusé") {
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

                if (error.message === "Vous ne pouvez pas modifier un administrateur") {
                    response.status(403).json({
                        error: error.message
                    });
                    return;
                }

                if (error.message === "Vous ne pouvez pas modifier votre propre compte via cette route") {
                    response.status(403).json({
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

                if (error.message === "Service de hashage non disponible") {
                    response.status(500).json({
                        error: "Erreur interne du serveur"
                    });
                    return;
                }

                // Erreur générique
                response.status(400).json({
                    error: error.message || "Erreur lors de la mise à jour de l'utilisateur"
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