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
import compression from 'compression';
import dotenv from 'dotenv';

dotenv.config();

export class ApiExpress implements Api {
    private app: Express;
    private addedRoutes: any[] = [];

    private constructor(routes: Route[]) {
        this.app = express();

        // ============================================================
        // 1. 🔒 SÉCURITÉ - Helmet
        // ============================================================
        this.app.use(helmet({
            crossOriginResourcePolicy: { policy: "cross-origin" },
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
        // 2. 🔄 COMPRESSION
        // ============================================================
        this.app.use(compression({
            level: 6,
            threshold: 1024,
            filter: (req, res) => {
                if (req.headers['x-no-compression']) {
                    return false;
                }
                return compression.filter(req, res);
            }
        }));

        // ============================================================
        // 3. 🌐 CORS - Configuration complète pour éviter les 401
        // ============================================================
this.app.use(cors({
    origin: function (origin, callback) {
        // Autoriser les requêtes sans origin (ex: appels API)
        if (!origin) return callback(null, true);
        
        // ✅ Définir les origines autorisées avec des valeurs par défaut
        const allowedOrigins: string[] = [
            "http://localhost:3000",
            "http://localhost:3001",
            "http://localhost:8000",
            "https://teach-frontend.onrender.com",
            process.env.FRONTEND_URL,
            process.env.CLIENT_URL,
        ].filter((url): url is string => !!url); // ✅ Filtre TypeScript-safe
        
        // ✅ En développement, autoriser toutes les origines
        if (process.env.NODE_ENV === 'development') {
            return callback(null, true);
        }
        
        // ✅ Vérifier si l'origine est autorisée
        const isAllowed = allowedOrigins.some(allowed => 
            origin === allowed || origin.startsWith(allowed)
        );
        
        if (isAllowed) {
            callback(null, true);
        } else {
            console.warn(`⚠️ CORS bloqué pour l'origine: ${origin}`);
            console.log('📋 Origines autorisées:', allowedOrigins);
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
        'X-CSRF-Token',
        'X-Token-Refreshed'
    ],
    exposedHeaders: ['Set-Cookie', 'Authorization', 'X-Token-Refreshed'],
    maxAge: 86400,
}));

        // ============================================================
        // 4. 📦 BODY PARSER
        // ============================================================
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

        // ============================================================
        // 5. 🍪 COOKIE PARSER
        // ============================================================
        this.app.use(cookieParser());

        // ============================================================
        // 6. 🚦 RATE LIMITER (optionnel)
        // ============================================================
        // this.app.use(rateLimiter);

        // ============================================================
        // 7. 📚 SWAGGER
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
        // 8. 🗺️ ROUTES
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
            
            // ✅ Gestion des erreurs CORS
            if (err.message === 'Not allowed by CORS') {
                res.status(403).json({
                    success: false,
                    message: 'Accès non autorisé par CORS',
                    code: 'CORS_ERROR'
                });
                return;
            }
            
            // ✅ Gestion des erreurs JWT
            if (err.name === 'JsonWebTokenError') {
                res.status(401).json({
                    success: false,
                    message: 'Token invalide',
                    code: 'INVALID_TOKEN'
                });
                return;
            }
            
            if (err.name === 'TokenExpiredError') {
                res.status(401).json({
                    success: false,
                    message: 'Token expiré',
                    code: 'TOKEN_EXPIRED'
                });
                return;
            }
            
            res.status(err.status || 500).json({
                success: false,
                message: err.message || 'Erreur interne du serveur',
                code: err.code || 'INTERNAL_ERROR'
            });
        });
    }

    public static create(routes: Route[]) {
        return new ApiExpress(routes);
    }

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
                hasAuth: middlewares.some(m => m.name === 'authMiddleware' || m.name === 'authMiddlewareWrapper')
            });
        });
    }

    public start(port: number) {
        this.app.listen(port, "0.0.0.0", () => {
            console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║                                                                   ║
║   🚀  Server running on port ${port}                                 ║
║   📚  Swagger: http://localhost:${port}/docs                        ║
║   🌍  Environment: ${process.env.NODE_ENV || 'development'}           ║
║   📦  Compression: Active (level 6)                               ║
║   🔒  CORS: ${process.env.NODE_ENV === 'development' ? 'Ouvert' : 'Restreint'}   ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝
            `);
            this.listRoutes();
        });
    }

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

    public getApp(): Express {
        return this.app;
    }
}