// src/infrastructure/api/express/api.express.ts
import type { Api } from "../api.js";
import express, { type Express } from "express";
import type { Route } from "./routes/route.js";
import { rateLimiter } from "./middlewares/rate-limit.js";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "../../docs/swagger.js";
import cookieParser from "cookie-parser";
import cors from 'cors';
import helmet from 'helmet';
// ✅ Import avec gestion des types
import compression from 'compression';
import { authMiddleware } from "./middlewares/auth.middleware.js";
import dotenv from 'dotenv';

dotenv.config();

export class ApiExpress implements Api {
    private app: Express;
    private addedRoutes: any[] = [];

    private constructor(routes: Route[]) {
        this.app = express();

        // ============================================================
        // 1. 🔒 SÉCURITÉ - Helmet (protection des headers)
        // ============================================================
        this.app.use(helmet({
            crossOriginResourcePolicy: { policy: "cross-origin" },
            // ✅ Configurations supplémentaires
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    scriptSrc: ["'self'", "'unsafe-inline'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    imgSrc: ["'self'", "data:", "https:"],
                },
            },
        }));

        // ============================================================
        // 2. 🔄 COMPRESSION - Gzip pour les réponses (avec options)
        // ============================================================
        this.app.use(compression({
            // ✅ Niveau de compression (1-9)
            level: 6,
            // ✅ Seuil minimum en bytes avant compression
            threshold: 1024,
            // ✅ Filtre pour ne compresser que certains types
            filter: (req, res) => {
                if (req.headers['x-no-compression']) {
                    return false;
                }
                return compression.filter(req, res);
            }
        }));

        // ============================================================
        // 3. 🌐 CORS - Configuration complète
        // ============================================================
        this.app.use(cors({
            origin: function (origin, callback) {
                if (!origin) return callback(null, true);
                
                const allowedOrigins = [
                    "http://localhost:3000",
                    "http://localhost:3001",
                    "http://localhost:8000",
                    process.env.FRONTEND_URL,
                    process.env.CLIENT_URL,
                ].filter(Boolean);
                
                const isAllowed = allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development';
                
                if (isAllowed) {
                    callback(null, true);
                } else {
                    console.warn(`⚠️ CORS bloqué pour l'origine: ${origin}`);
                    callback(new Error('Not allowed by CORS'));
                }
            },
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: [
                'Content-Type',
                'Authorization',
                'Accept',
                'Cookie',
                'X-Requested-With',
                'X-CSRF-Token'
            ],
            exposedHeaders: ['Set-Cookie', 'Authorization'],
            maxAge: 86400,
        }));

        // ============================================================
        // 4. 📦 BODY PARSER - Lecture des requêtes
        // ============================================================
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

        // ============================================================
        // 5. 🍪 COOKIE PARSER - Lecture des cookies
        // ============================================================
        this.app.use(cookieParser());

        // ============================================================
        // 6. 🚦 RATE LIMITER - Protection anti-attaque
        // ============================================================
        // this.app.use(rateLimiter);

        // ============================================================
        // 7. 📚 SWAGGER - Documentation interactive
        // ============================================================
        this.app.use(
            "/docs",
            swaggerUi.serve,
            swaggerUi.setup(swaggerSpec, {
                swaggerOptions: {
                    persistAuthorization: true,
                    withCredentials: true,
                },
                customCss: '.swagger-ui .topbar { display: none }',
                customSiteTitle: "Teach API Documentation",
            })
        );

        // ============================================================
        // 8. 🗺️ ROUTES - Enregistrement des routes
        // ============================================================
        this.addRoutes(routes);

        // ============================================================
        // 9. ❌ GESTION DES ERREURS 404
        // ============================================================
        this.app.use((req, res) => {
            res.status(404).json({
                success: false,
                message: `Route ${req.method} ${req.url} non trouvée`,
                code: 'NOT_FOUND'
            });
        });

        // ============================================================
        // 10. ⚠️ GESTION DES ERREURS GLOBALES
        // ============================================================
        this.app.use((err: any, req: any, res: any, next: any) => {
            console.error('❌ Erreur globale:', err);
            res.status(err.status || 500).json({
                success: false,
                message: err.message || 'Erreur interne du serveur',
                code: err.code || 'INTERNAL_ERROR'
            });
        });
    }

    // ============================================================
    // 🏭 FACTORY METHOD - Création d'une instance
    // ============================================================
    public static create(routes: Route[]) {
        return new ApiExpress(routes);
    }

    // ============================================================
    // 📍 AJOUT DES ROUTES
    // ============================================================
    private addRoutes(routes: Route[]) {
        routes.forEach((route) => {
            const path = route.getPath();
            const method = route.getMethod();
            const handler = route.getHandler();
            const middlewares = route.getMiddlewares?.() || [];

            // ✅ Injection des routes avec middlewares
            this.app[method](path, ...middlewares, handler);

            this.addedRoutes.push({
                path,
                method,
                middlewares: middlewares.length,
                hasAuth: middlewares.some(m => m.name === 'authMiddleware')
            });
        });
    }

    // ============================================================
    // 🚀 DÉMARRAGE DU SERVEUR
    // ============================================================
    public start(port: number) {
        this.app.listen(port, "0.0.0.0", () => {
            console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║                                                                   ║
║   🚀  Server running on port ${port}                                 ║
║   📚  Swagger: http://localhost:${port}/docs                        ║
║   🌍  Environment: ${process.env.NODE_ENV || 'development'}           ║
║   📦  Compression: Active (level 6)                               ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝
            `);
            this.listRoutes();
        });
    }

    // ============================================================
    // 📋 LISTE DES ROUTES ENREGISTRÉES
    // ============================================================
    private listRoutes() {
        console.log("\n📌 Registered routes:");
        console.log("─".repeat(70));
        
        this.addedRoutes.forEach((route) => {
            const authIcon = route.hasAuth ? '🔒' : '🌐';
            console.log(`   ${authIcon} ${route.method.toUpperCase().padEnd(6)} ${route.path.padEnd(35)} (${route.middlewares} middlewares)`);
        });
        
        console.log("─".repeat(70));
        console.log(`📊 Total: ${this.addedRoutes.length} routes\n`);
    }

    // ============================================================
    // 🔧 MÉTHODE UTILITAIRE - Pour les tests
    // ============================================================
    public getApp(): Express {
        return this.app;
    }
}