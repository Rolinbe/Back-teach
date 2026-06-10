// src/infrastructure/api/express/routes/user/create.user.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { CreateUserUseCase } from "../../../../../usecases/user_usecase/admin/create.user.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";
import { CloudinaryValidator } from "../../../../media/cloudinary.validator.js";

/**
 * @swagger
 * /admin/users:
 *   post:
 *     summary: Créer un utilisateur (Admin)
 *     description: |
 *       Permet à un administrateur de créer un nouvel utilisateur.
 *       Le mot de passe sera haché automatiquement.
 *       
 *       **Règles métier :**
 *       - Seul un ADMIN peut créer des utilisateurs
 *       - L'email doit être unique et valide
 *       - Le mot de passe doit contenir au moins 8 caractères
 *       - L'utilisateur doit avoir au moins 18 ans
 *       - Le CIN (optionnel) doit contenir au moins 8 caractères
 *     tags:
 *       - Admin
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - nom
 *               - prenom
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email de l'utilisateur
 *                 example: "jean.dupont@example.com"
 *               nom:
 *                 type: string
 *                 description: Nom de famille
 *                 example: "Dupont"
 *               prenom:
 *                 type: string
 *                 description: Prénom
 *                 example: "Jean"
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 description: Mot de passe (min 8 caractères)
 *                 example: "Password123"
 *               role:
 *                 type: string
 *                 enum: [ADMIN, PEDAGOGIQUE, FORMATEUR, MENTOR, ABONNE]
 *                 default: ABONNE
 *                 description: Rôle de l'utilisateur
 *               volet:
 *                 type: string
 *                 enum: [BUSINESS, FREELANCE]
 *                 default: FREELANCE
 *                 description: Volet de l'utilisateur
 *               telephone:
 *                 type: string
 *                 nullable: true
 *                 description: Numéro de téléphone
 *                 example: "0612345678"
 *               adresse:
 *                 type: string
 *                 nullable: true
 *                 description: Adresse postale
 *               cin:
 *                 type: string
 *                 minLength: 8
 *                 nullable: true
 *                 description: Carte d'identité nationale
 *               pseudo:
 *                 type: string
 *                 nullable: true
 *                 description: Pseudo (unique)
 *               dateNaissance:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *                 description: Date de naissance (format YYYY-MM-DD)
 *               bio:
 *                 type: string
 *                 maxLength: 500
 *                 nullable: true
 *                 description: Biographie
 *               photoUrl:
 *                 type: string
 *                 nullable: true
 *                 description: URL de la photo de profil
 *     responses:
 *       201:
 *         description: Utilisateur créé avec succès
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
 *                   example: "Utilisateur créé avec succès"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     email:
 *                       type: string
 *                     nom:
 *                       type: string
 *                     prenom:
 *                       type: string
 *                     role:
 *                       type: string
 *                     volet:
 *                       type: string
 *                     statut:
 *                       type: string
 *                     emailVerifie:
 *                       type: boolean
 *                     photoUrl:
 *                       type: string
 *                       format: binary
 *                     niveauGlobal:
 *                       type: integer
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Erreur de validation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé (Admin uniquement)
 */
export class CreateUserRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: CreateUserUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: CreateUserUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): CreateUserRoute {
    return new CreateUserRoute(
      "/admin/users",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const adminId = (req as any).user?.sub;

        // ✅ Lire les URLs directement du body (pas de fichiers)
              let photoUrl = req.body.photoUrl || req.body.photoUrl || null;
            
        
              // ✅ Valider les URLs Cloudinary
              if (photoUrl) {
                photoUrl = await CloudinaryValidator.validateImage(photoUrl);
              }
        
             
        const {
          email,
          nom,
          prenom,
          password,
          role,
          volet,
          telephone,
          adresse,
          cin,
          pseudo,
          dateNaissance,
          bio
        } = req.body;

        // Validation de l'admin
        if (!adminId) {
          res.status(401).json({ 
            success: false, 
            error: "Non authentifié" 
          });
          return;
        }

        // Validations des champs requis
        if (!email) {
          res.status(400).json({ 
            success: false, 
            error: "L'email est requis" 
          });
          return;
        }

        if (!nom || nom.trim().length < 2) {
          res.status(400).json({ 
            success: false, 
            error: "Le nom est requis (minimum 2 caractères)" 
          });
          return;
        }

        if (!prenom || prenom.trim().length < 2) {
          res.status(400).json({ 
            success: false, 
            error: "Le prénom est requis (minimum 2 caractères)" 
          });
          return;
        }

        if (!password || password.length < 8) {
          res.status(400).json({ 
            success: false, 
            error: "Le mot de passe doit contenir au moins 8 caractères" 
          });
          return;
        }

        // Validation du format email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          res.status(400).json({ 
            success: false, 
            error: "Format d'email invalide" 
          });
          return;
        }

        // Validation du CIN (si fourni)
        if (cin && cin.length < 8) {
          res.status(400).json({ 
            success: false, 
            error: "Le CIN doit contenir au moins 8 caractères" 
          });
          return;
        }

        // Validation de la date de naissance (si fournie)
        let parsedDateNaissance: Date | undefined;
        if (dateNaissance) {
          parsedDateNaissance = new Date(dateNaissance);
          if (isNaN(parsedDateNaissance.getTime())) {
            res.status(400).json({ 
              success: false, 
              error: "Format de date de naissance invalide" 
            });
            return;
          }
        }

        // Validation de la bio (si fournie)
        if (bio && bio.length > 500) {
          res.status(400).json({ 
            success: false, 
            error: "La bio ne peut pas dépasser 500 caractères" 
          });
          return;
        }

        // Exécution du use case
        const result = await this.usecase.execute(adminId, {
          email,
          nom,
          prenom,
          password,
          role,
          volet,
          telephone: telephone || null,
          adresse: adresse || null,
          cin: cin || null,
          pseudo: pseudo || null,
          dateNaissance: parsedDateNaissance,
          bio: bio || null,
          photoUrl: photoUrl || null
        });

        res.status(201).json({
          success: true,
          message: "Utilisateur créé avec succès",
          data: result
        });
      } catch (error: any) {
        console.error("CreateUserRoute error:", error);
        
        // Gestion des erreurs spécifiques
        if (error.message?.includes("existe déjà")) {
          res.status(400).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        if (error.message?.includes("doit avoir au moins 18 ans")) {
          res.status(400).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        if (error.message?.includes("non autorisé")) {
          res.status(403).json({ 
            success: false, 
            error: error.message 
          });
          return;
        }
        
        res.status(400).json({ 
          success: false, 
          error: error.message || "Erreur lors de la création de l'utilisateur" 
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