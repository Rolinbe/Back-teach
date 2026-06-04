import { RequestHandler, Request, Response } from "express";
import { ListModuleUseCase } from "../../../../../usecases/module_usecase/list.module.usecase";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { ListFormationRoute } from "../formation/list.formation.route";
import { HttpMethod, Route } from "../route";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway";



/**
 * @openapi
 * /modules:
 *   get:
 *     summary: Liste des modules
 *     description: Retourne les modules avec pagination et filtres
 *     tags:
 *       - Modules
 *
 *     security:
 *       - cookieAuth: []
 *
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         example: 1
 *
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         example: 12
 *
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *
 *
 *     responses:
 *       200:
 *         description: Liste des modules récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 totalPages:
 *                   type: integer     
 *       401:
 *         description: Unauthorized
 *
 *       403:
 *         description: Forbidden (RBAC / Volet mismatch)
 *
 *       500:
 *         description: Erreur serveur
 */




export class ListModuleRoute implements Route{
    private constructor(
private readonly path: string,
private readonly method: HttpMethod,
private readonly usecase: ListModuleUseCase,
private readonly refreshTokenGateway: RefreshTokenGateway
    ){}


    public static create(usecase: ListModuleUseCase, refreshTokenGateway: RefreshTokenGateway){
        return new ListModuleRoute(
            "/modules",
            HttpMethod.GET,
            usecase, 
            refreshTokenGateway
        )
    }

    public getMiddlewares(): RequestHandler[] {
        return [
            authMiddleware(this.refreshTokenGateway)

        ]
    }

    public getHandler(): RequestHandler {
            const usecase = this.usecase

        return async(req:Request, res:Response)=>{
            try{
                  const {
                    page,
                    limit,
                    search
                } = req.query;

                const filters: any = {};
                 if (page) filters.page = Number(page);
                if (limit) filters.limit = Number(limit);
                if (search) filters.search = search.toString();

                   const result = await usecase.execute(filters);

                return res.status(200).json(result);
            }catch(error: any){
                return res.status(500).json({
                    error: error.message || "Erreur serveur"
                });

            }
        



        }
        
    }
    public getPath(): string {

        return this.path;
        
    }
    getMethod(): HttpMethod {
        return this.method
    }
}