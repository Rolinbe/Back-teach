import { Request, RequestHandler, Response } from "express";
import { HttpMethod, Route } from "../route";
import { UpdateModuleUseCase } from "../../../../../usecases/module_usecase/update.module.usecase";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { rbacMiddleware } from "../../middlewares/role.middleware";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway";


/**
 * @openapi
 * /module/{id}:
 *   patch:
 *     tags:
 *       - Modules
 *     summary: Mise à jour d'une module
 *     description: Met à jour une module
 *     security:
 *        - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID du module
 *         schema:
 *           type: string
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
 *                 
 *               description:
 *                 type: string
 *               ordre:
 *                 type: number
 *               duree:
 *                 type: number
 *               prerequisIds:
 *                 type: array
 *                 
 *               estGratuit:
 *                 type: boolean
 *                 example: false
 *               image:
 *                 type: string
 *                
 *                 
 *
 *     responses:
 *       200:
 *         description: Module mise à jour avec succès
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
 *                 data:
 *                   type: object
 *
 *       400:
 *         description: Erreur de validation
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Non autorisé
 *       500:
 *         description: Erreur serveur
 */

export class UpdateModuleRoute implements Route{

    private constructor(
        
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: UpdateModuleUseCase,
        private readonly refreshTokenGateway: RefreshTokenGateway
    
    ){}

     getMiddlewares(): RequestHandler[] {
        return [
            authMiddleware(this.refreshTokenGateway),
            rbacMiddleware(['ADMIN', 'FORMATEUR','PEDAGOGIQUE'])
        ]
    }

    public static create(usecase: UpdateModuleUseCase, refreshTokenGateway:RefreshTokenGateway){
        return new UpdateModuleRoute(
            "/module/:id",
            HttpMethod.PATCH,
            usecase,
            refreshTokenGateway
        )
    }
    getHandler(): RequestHandler {
        return async (req:Request, res: Response)=>{
            try{
                const moduleId  = req.params.id;

                const {
                    titre,
                    titreMg,
                    description,
                    descriptionMg,
                    ordre,
                    duree,
                    prerequisIds,
                    estGratuit,
                    validationHumaine,
                    image
                } = req.body

                if (!moduleId) {
                return res.status(400).json({
                    success: false,
                    message: "moduleId manquant"
                });
                }

                const result = await this.usecase.execute({
                    moduleId,
                     titre,
                    titreMg,
                    description,
                    descriptionMg,
                    ordre,
                    duree,
                    prerequisIds,
                    estGratuit,
                    validationHumaine,
                    image
                })
            return res.status(200).json({
          success: true,
          message: "module mise à jour avec succès",
          data: result.toPublic()
        });

      } catch (error: any) {

        return res.status(400).json({
          success: false,
          message: error.message || "Erreur lors de la mise à jour"
        });
      }
        }
    }
  public getPath(): string {
    return this.path;
  }

  public getMethod(): HttpMethod {
    return this.method;
  }
   
    
}