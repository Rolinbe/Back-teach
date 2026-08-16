// src/interfaces/http/routes/cours/update.cours.route.ts

import type { Request, Response, RequestHandler } from "express";
import { Route, HttpMethod } from "../route.js";
import { UpdateCoursUseCase } from "../../../../../usecases/cours_usecase/update.cours.usecase.js";
import { TypeCours } from "../../../../../shared/constant.js";
import { authMiddleware
 } from "../../middlewares/auth.middleware.js";
 import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

/**
 * @swagger
 * /cours/{id}:
 *   patch:
 *     summary: Met à jour partiellement un cours existant
 *     tags:
 *       - Cours
 *
 *     security:
 *       - cookieAuth: []
 *
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID unique du cours
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titre:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 255
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *               ordre:
 *                 type: integer
 *                 minimum: 1
 *               dureeMinutes:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 180
 *               typeCours:
 *                 type: string
 *                 enum: [THEORIQUE, PRATIQUE, QUIZ, PROJET]
 *               resume:
 *                 type: string
 *                 maxLength: 500
 *               estGratuit:
 *                 type: boolean
 *
 *     responses:
 *       200:
 *         description: Cours mis à jour avec succès
 *       400:
 *         description: Erreur de validation
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès non autorisé
 *       404:
 *         description: Cours non trouvé
 *       409:
 *         description: Conflit d'ordre
 */
export class UpdateCoursRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: UpdateCoursUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(usecase: UpdateCoursUseCase, refreshTokenGateway: RefreshTokenGateway) {
    return new UpdateCoursRoute("/cours/:id", HttpMethod.PATCH, usecase, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway), rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR"])];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const {
          titre,
          titreMg,
          description,
          descriptionMg,
          ordre,
          dureeMinutes,
          typeCours,
          resume,
          resumeMg,
          estGratuit,
        } = req.body;

        // ─────────────────────────────────────────
        // VALIDATION DE L'ID
        // ─────────────────────────────────────────
        if (!id) {
          res.status(400).json({ error: "L'ID du cours est requis" });
          return;
        }

        // ─────────────────────────────────────────
        // VALIDATION DES CHAMPS (si fournis)
        // ─────────────────────────────────────────

        // RG-TC-001 : Validation du titre
        if (titre !== undefined) {
          if (typeof titre !== "string") {
            res.status(400).json({ error: "Le titre doit être une chaîne de caractères" });
            return;
          }
          if (titre.trim().length < 3) {
            res.status(400).json({ error: "Le titre doit contenir au moins 3 caractères" });
            return;
          }
          if (titre.length > 255) {
            res.status(400).json({ error: "Le titre ne peut pas dépasser 255 caractères" });
            return;
          }
        }

        // RG-TC-002 & RG-TC-003 : Validation de la durée
        if (dureeMinutes !== undefined) {
          const dureeNum = Number(dureeMinutes);
          if (isNaN(dureeNum)) {
            res.status(400).json({ error: "La durée doit être un nombre" });
            return;
          }
          if (dureeNum <= 0) {
            res.status(400).json({ error: "La durée doit être supérieure à 0" });
            return;
          }
          if (dureeNum > 180) {
            res.status(400).json({ error: "La durée ne peut pas dépasser 180 minutes (3 heures)" });
            return;
          }
        }

        // RG-TC-004 : Validation du type de cours
        let validTypeCours: TypeCours | undefined;
        if (typeCours !== undefined) {
          const validTypes = ["THEORIQUE", "PRATIQUE", "QUIZ", "PROJET"];
          if (!validTypes.includes(typeCours)) {
            res.status(400).json({
              error: `Type de cours invalide. Valeurs acceptées: ${validTypes.join(", ")}`,
            });
            return;
          }
          validTypeCours = typeCours as TypeCours;
        }

        // Validation de l'ordre
        let validOrdre: number | undefined;
        if (ordre !== undefined) {
          const ordreNum = Number(ordre);
          if (isNaN(ordreNum)) {
            res.status(400).json({ error: "L'ordre doit être un nombre" });
            return;
          }
          if (ordreNum <= 0) {
            res.status(400).json({ error: "L'ordre doit être supérieur à 0" });
            return;
          }
          validOrdre = ordreNum;
        }

        // Validation de la durée
        let validDureeMinutes: number | undefined;
        if (dureeMinutes !== undefined) {
          const dureeNum = Number(dureeMinutes);
          if (isNaN(dureeNum)) {
            res.status(400).json({ error: "La durée doit être un nombre" });
            return;
          }
          if (dureeNum <= 0) {
            res.status(400).json({ error: "La durée doit être supérieure à 0" });
            return;
          }
          if (dureeNum > 180) {
            res.status(400).json({ error: "La durée ne peut pas dépasser 180 minutes (3 heures)" });
            return;
          }
          validDureeMinutes = dureeNum;
        }

        // Validation de la description
        let validDescription: string | null | undefined;
        if (description !== undefined) {
          if (description !== null && description.length > 2000) {
            res.status(400).json({ error: "La description ne peut pas dépasser 2000 caractères" });
            return;
          }
          validDescription = description?.trim() ?? null;
        }

        // Validation du résumé
        let validResume: string | null | undefined;
        if (resume !== undefined) {
          if (resume !== null && resume.length > 500) {
            res.status(400).json({ error: "Le résumé ne peut pas dépasser 500 caractères" });
            return;
          }
          validResume = resume?.trim() ?? null;
        }

        // Au moins un champ à mettre à jour
        if (
          titre === undefined &&
          titreMg === undefined &&
          description === undefined &&
          descriptionMg === undefined &&
          ordre === undefined &&
          dureeMinutes === undefined &&
          typeCours === undefined &&
          resume === undefined &&
          resumeMg === undefined &&
          estGratuit === undefined
        ) {
          res.status(400).json({ error: "Au moins un champ doit être fourni pour la mise à jour" });
          return;
        }

        // ─────────────────────────────────────────
        // CONSTRUCTION DYNAMIQUE DU DTO
        // Pour éviter les problèmes avec exactOptionalPropertyTypes
        // et conversion correcte des types
        // ─────────────────────────────────────────
        const dto: {
          coursId: string;
          titre?: string;
          titreMg?: string | null;
          description?: string | null;
          descriptionMg?: string | null;
          ordre?: number;
          dureeMinutes?: number;
          typeCours?: TypeCours;
          resume?: string | null;
          resumeMg?: string | null;
          estGratuit?: boolean;
        } = {
          coursId: id,
        };

        // Ajouter uniquement les propriétés qui sont définies
        if (titre !== undefined) {
          dto.titre = titre.trim();
        }

        if (titreMg !== undefined) {
          dto.titreMg = titreMg?.trim() ?? null;
        }

        if (validDescription !== undefined) {
          dto.description = validDescription;
        }

        if (descriptionMg !== undefined) {
          dto.descriptionMg = descriptionMg?.trim() ?? null;
        }

        if (validOrdre !== undefined) {
          dto.ordre = validOrdre;
        }

        if (validDureeMinutes !== undefined) {
          dto.dureeMinutes = validDureeMinutes;
        }

        if (validTypeCours !== undefined) {
          dto.typeCours = validTypeCours;
        }

        if (validResume !== undefined) {
          dto.resume = validResume;
        }

        if (resumeMg !== undefined) {
          dto.resumeMg = resumeMg?.trim() ?? null;
        }

        if (estGratuit !== undefined) {
          dto.estGratuit = Boolean(estGratuit);
        }

        // ─────────────────────────────────────────
        // EXÉCUTION DE L'USECASE
        // ─────────────────────────────────────────
        const result = await this.usecase.execute(dto);

        res.status(200).json({
          success: true,
          cours: result,
        });
      } catch (error: any) {
        console.error("UpdateCoursRoute error:", error);

        if (
          error.message?.includes("doit contenir") ||
          error.message?.includes("doit être") ||
          error.message?.includes("supérieur") ||
          error.message?.includes("invalide") ||
          error.message?.includes("requis")
        ) {
          res.status(400).json({ error: error.message });
          return;
        }

        if (error.message?.includes("non trouvé")) {
          res.status(404).json({ error: error.message });
          return;
        }

        if (error.message?.includes("existe déjà")) {
          res.status(409).json({ error: error.message });
          return;
        }

        res.status(500).json({
          error: error.message || "Erreur serveur lors de la mise à jour du cours",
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

// ─────────────────────────────────────────
// ROUTE PUT (remplacement complet)
// ─────────────────────────────────────────
// export class PutCoursRoute implements Route {
//   private constructor(
//     private readonly path: string,
//     private readonly method: HttpMethod,
//     private readonly usecase: UpdateCoursUseCase
//   ) {}

//   public static create(usecase: UpdateCoursUseCase) {
//     return new PutCoursRoute("/cours/:id", HttpMethod.PUT, usecase);
//   }

//   public getMiddlewares() {
//     return [authMiddleware, rbacMiddleware(["ADMIN", "PEDAGOGIQUE", "FORMATEUR"])];
//   }

//   public getHandler(): RequestHandler {
//     return async (req: Request, res: Response): Promise<void> => {
//       try {
//         const { id } = req.params;
//         const {
//           titre,
//           description,
//           ordre,
//           dureeMinutes,
//           typeCours,
//           resume,
//           estGratuit,
//         } = req.body;

//         // ─────────────────────────────────────────
//         // VALIDATION DE L'ID
//         // ─────────────────────────────────────────
//         if (!id) {
//           res.status(400).json({ error: "L'ID du cours est requis" });
//           return;
//         }

//         // ─────────────────────────────────────────
//         // VALIDATION DES CHAMPS OBLIGATOIRES (PUT)
//         // ─────────────────────────────────────────
//         if (!titre || typeof titre !== "string" || titre.trim().length < 3) {
//           res.status(400).json({ error: "Le titre est requis et doit contenir au moins 3 caractères" });
//           return;
//         }

//         if (dureeMinutes === undefined || dureeMinutes === null) {
//           res.status(400).json({ error: "La durée est requise" });
//           return;
//         }

//         const dureeNum = Number(dureeMinutes);
//         if (isNaN(dureeNum) || dureeNum <= 0 || dureeNum > 180) {
//           res.status(400).json({ error: "La durée doit être comprise entre 1 et 180 minutes" });
//           return;
//         }

//         if (ordre === undefined || ordre === null) {
//           res.status(400).json({ error: "L'ordre est requis" });
//           return;
//         }

//         const ordreNum = Number(ordre);
//         if (isNaN(ordreNum) || ordreNum <= 0) {
//           res.status(400).json({ error: "L'ordre doit être un nombre supérieur à 0" });
//           return;
//         }

//         if (!typeCours) {
//           res.status(400).json({ error: "Le type de cours est requis" });
//           return;
//         }

//         const validTypes = ["THEORIQUE", "PRATIQUE", "QUIZ", "PROJET"];
//         if (!validTypes.includes(typeCours)) {
//           res.status(400).json({
//             error: `Type de cours invalide. Valeurs acceptées: ${validTypes.join(", ")}`,
//           });
//           return;
//         }

//         // ─────────────────────────────────────────
//         // EXÉCUTION DE L'USECASE (PUT = toutes les propriétés sont définies)
//         // ─────────────────────────────────────────
//         const result = await this.usecase.execute({
//           coursId: id,
//           titre: titre.trim(),
//           description: description?.trim() ?? null,
//           ordre: ordreNum,
//           dureeMinutes: dureeNum,
//           typeCours: typeCours as TypeCours,
//           resume: resume?.trim() ?? null,
//           estGratuit: estGratuit === true || estGratuit === "true",
//         });

//         res.status(200).json({
//           success: true,
//           cours: result,
//         });
//       } catch (error: any) {
//         console.error("PutCoursRoute error:", error);

//         if (error.message?.includes("non trouvé")) {
//           res.status(404).json({ error: error.message });
//           return;
//         }

//         if (error.message?.includes("existe déjà")) {
//           res.status(409).json({ error: error.message });
//           return;
//         }

//         res.status(500).json({
//           error: error.message || "Erreur serveur lors de la mise à jour du cours",
//         });
//       }
//     };
//   }

//   public getPath(): string {
//     return this.path;
//   }

//   public getMethod(): HttpMethod {
//     return this.method;
//   }
// }