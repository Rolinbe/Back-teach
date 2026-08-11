// src/infrastructure/api/express/routes/admin/list.mentor.assignments.route.ts

import type { PrismaClient } from "@prisma/client";
import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

export class ListMentorAssignmentsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly prisma: PrismaClient,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    prisma: PrismaClient,
    refreshTokenGateway: RefreshTokenGateway
  ): ListMentorAssignmentsRoute {
    return new ListMentorAssignmentsRoute("/admin/mentor-assignments", HttpMethod.GET, prisma, refreshTokenGateway);
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ADMIN"]),
    ];
  }

  public getHandler(): RequestHandler {
    return async (_req: Request, res: Response): Promise<void> => {
      try {
        const [mentors, apprenants] = await Promise.all([
          this.prisma.user.findMany({
            where: { role: "MENTOR" },
            select: { id: true, nom: true, prenom: true, email: true, photoUrl: true },
            orderBy: { createdAt: "asc" },
          }),
          this.prisma.user.findMany({
            where: { role: "ABONNE" },
            select: {
              id: true,
              nom: true,
              prenom: true,
              email: true,
              photoUrl: true,
              mentorId: true,
              mentor: { select: { id: true, nom: true, prenom: true } },
            },
            orderBy: { createdAt: "asc" },
          }),
        ]);

        res.status(200).json({
          success: true,
          data: {
            mentors,
            apprenants: apprenants.map((a) => ({
              id: a.id,
              nom: a.nom,
              prenom: a.prenom,
              email: a.email,
              photoUrl: a.photoUrl,
              mentorId: a.mentorId,
              mentorNom: a.mentor ? `${a.mentor.prenom} ${a.mentor.nom}` : null,
            })),
          },
        });
      } catch (error: any) {
        console.error("❌ [ListMentorAssignmentsRoute] Erreur:", error?.message);
        res.status(500).json({ success: false, error: error?.message || "Erreur lors de la récupération des assignations" });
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
