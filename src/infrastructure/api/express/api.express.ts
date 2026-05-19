import type { Api } from "../api.js";
import express, { type Express } from "express";
import type { Route } from "./routes/route.js";
import { rateLimiter } from "./middlewares/rate-limit.js";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "../../docs/swagger.js";
import cookieParser from "cookie-parser";
import cors from 'cors';
import { authMiddleware } from "./middlewares/auth.middleware.js";
export class ApiExpress implements Api {
    private app: Express;
     private addedRoutes: any[] = [];

    private constructor(routes: Route[]) {
        this.app = express();
        this.app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://localhost:8000",
   
  ],
  credentials: true
}));
        this.app.use(express.json());
        
        // ✅ FIX ICI
        this.app.use(cookieParser());


        this.app.use(rateLimiter);

        this.app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
        swaggerOptions: {
            persistAuthorization: true,
            withCredentials: true,
        },
    })
);
    

        this.addRoutes(routes);
      
    }

    public static create(routes: Route[]) {
        return new ApiExpress(routes);
    }

   

private addRoutes(routes: Route[]) {

    routes.forEach((route) => {

        const path = route.getPath();
        const method = route.getMethod();
        const handler = route.getHandler();

        // ✅ récupère middlewares si existent
        const middlewares =
            route.getMiddlewares?.() || [];

        // ✅ injection propre Express
        this.app[method](
            path,
            ...middlewares,
            handler
        );

        this.addedRoutes.push({
            path,
            method
        });
    });
}

    public start(port: number) {
        this.app.listen(port, () => {
            console.log(` Server running on port ${port}`);
            this.listRoutes();
        });
    }

    private listRoutes() {
    const stack = this.app._router?.stack ?? [];

    const routes = stack
        .filter((layer: any) => layer.route)
        .map((layer: any) => ({
            path: layer.route.path,
            method: layer.route.stack[0].method,
        }));

    console.log("📌 Registered routes:", this.addedRoutes);
}
}