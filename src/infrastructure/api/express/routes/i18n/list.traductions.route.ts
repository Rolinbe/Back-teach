// src/infrastructure/api/express/routes/i18n/list.traductions.route.ts

import type { Request, Response, RequestHandler } from "express";
import type { Route } from "../route.js";
import { HttpMethod } from "../route.js";
import { ListTraductionsUseCase } from "../../../../../usecases/i18n/list.traductions.usecase.js";

export class ListTraductionsRoute implements Route {
  private constructor(
    private readonly path: string,
    private readonly method: HttpMethod,
    private readonly usecase: ListTraductionsUseCase
  ) {}

  public static create(usecase: ListTraductionsUseCase): ListTraductionsRoute {
    return new ListTraductionsRoute("/i18n", HttpMethod.GET, usecase);
  }

  public getMiddlewares(): RequestHandler[] {
    return [];
  }

  public getHandler(): RequestHandler {
    return async (req: Request, res: Response): Promise<void> => {
      try {
        const locale = typeof req.query.locale === "string" ? req.query.locale : undefined;
        const result = this.usecase.execute(locale);
        res.status(200).json({ success: true, data: result });
      } catch (error: any) {
        console.error("❌ [ListTraductionsRoute] Erreur:", error.message);
        res.status(400).json({ error: error.message || "Erreur lors de la récupération des traductions" });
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
