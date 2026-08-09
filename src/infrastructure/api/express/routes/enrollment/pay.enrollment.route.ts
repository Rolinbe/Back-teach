// src/infrastructure/api/express/routes/enrollment/pay.enrollment.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { PayEnrollmentUseCase } from "../../../../../usecases/enrollment_usecase/pay.enrollment.usecase.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { rbacMiddleware } from "../../middlewares/role.middleware.js";
import type { RefreshTokenGateway } from "../../../../../domain/gateways/refresh.gateway.js";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const METHODES_AUTORISEES = ["CARD", "BANK_TRANSFER", "MOBILE_MONEY", "MANUAL"];

export class PayEnrollmentRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: PayEnrollmentUseCase,
    private readonly refreshTokenGateway: RefreshTokenGateway
  ) {}

  public static create(
    usecase: PayEnrollmentUseCase,
    refreshTokenGateway: RefreshTokenGateway
  ): PayEnrollmentRoute {
    return new PayEnrollmentRoute(
      "/enrollments/:enrollmentId/payer",
      HttpMethod.POST,
      usecase,
      refreshTokenGateway
    );
  }

  public getMiddlewares(): RequestHandler[] {
    return [
      authMiddleware(this.refreshTokenGateway),
      rbacMiddleware(["ABONNE", "ADMIN", "PEDAGOGIQUE"])
    ];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const userId = (req as any).user?.sub;
        const { enrollmentId } = req.params;
        const { paymentMethod, transactionId } = req.body ?? {};

        if (!enrollmentId || !UUID_REGEX.test(enrollmentId)) {
          res.status(400).json({ success: false, error: "ID d'inscription invalide" });
          return;
        }

        if (paymentMethod && !METHODES_AUTORISEES.includes(String(paymentMethod).toUpperCase())) {
          res.status(400).json({
            success: false,
            error: "Méthode de paiement invalide",
          });
          return;
        }

        const dto: {
          userId: string;
          enrollmentId: string;
          paymentMethod?: string;
          transactionId?: string;
        } = { userId, enrollmentId };
        if (paymentMethod) dto.paymentMethod = String(paymentMethod).toUpperCase();
        if (transactionId) dto.transactionId = String(transactionId);

        const result = await this.usecase.execute(dto);

        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [PayEnrollmentRoute] Erreur:", error.message);
        if (error.message?.includes("non trouvée")) {
          res.status(404).json({ success: false, error: error.message });
          return;
        }
        if (error.message?.includes("pas en attente")) {
          res.status(400).json({ success: false, error: error.message });
          return;
        }
        if (error.message?.includes("pas autorisé")) {
          res.status(403).json({ success: false, error: error.message });
          return;
        }
        res.status(400).json({ success: false, error: error.message || "Erreur lors du paiement" });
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
