import { RequestHandler, Request, Response } from "express";
import { ListCoursUseCase } from "../../../../../usecases/cours_usecase/list.cours.usecase";
import { HttpMethod, Route } from "../route";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway";
import { CoursUnlockService } from "../../../../../usecases/cours_usecase/cours.unlock.service";
/**
 * @swagger
 *
 * /cours/module/{moduleId}:
 *   get:
 *     summary: Récupère tous les cours d'un module (sans pagination)
 *     tags:
 *       - Cours
 *     parameters:
 *       - in: path
 *         name: moduleId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID du module
 *     responses:
 *       200:
 *         description: Liste des cours du module
 */



export class ListCoursByModuleRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListCoursUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway,
    private readonly unlockService: CoursUnlockService
  ) {}

  public static create(
    usecase: ListCoursUseCase,
    refreshTokenGateway: RefreshTokenGateway,
    unlockService: CoursUnlockService
  ) {
    return new ListCoursByModuleRoute("/cours/module/:moduleId", HttpMethod.GET, usecase, refreshTokenGateway, unlockService);
  }

  public getMiddlewares(): RequestHandler[] {
    return [authMiddleware(this.refreshTokenGateway)];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const { moduleId } = req.params;

        if (!moduleId) {
          res.status(400).json({ error: "L'ID du module est requis" });
          return;
        }

        const cours = await this.usecase.findByModuleId(moduleId);

        // Déblocage séquentiel calculé par utilisateur (parcours séquencé CDC M03)
        const user = (req as any).user;
        const isStaff =
          user?.role === "ADMIN" ||
          user?.role === "FORMATEUR" ||
          user?.role === "MENTOR" ||
          user?.role === "PEDAGOGIQUE";
        if (user?.sub && !isStaff) {
          for (const c of cours) {
            c.estDebloque = (await this.unlockService.statutDebloquage(c, user.sub)).debloque;
          }
        }

        res.status(200).json({
          success: true,
          moduleId,
          total: cours.length,
          cours,
        });
      } catch (error: any) {
        console.error("ListCoursByModuleRoute error:", error);
        res.status(500).json({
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
