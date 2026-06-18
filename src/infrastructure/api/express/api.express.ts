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
        // 3. 🌐 CORS - CONFIGURATION CORRIGÉE ET ROBUSTE
        // ============================================================
        this.app.use(cors({
            origin: function (origin, callback) {
                // ✅ 1. Autoriser les requêtes sans origin (ex: appels serveur, curl)
                if (!origin) {
                    return callback(null, true);
                }

                // ✅ 2. En développement, autoriser TOUTES les origines
                const isDevelopment = process.env.NODE_ENV === 'development' || 
                                     process.env.NODE_ENV === 'dev' ||
                                     !process.env.NODE_ENV;

                if (isDevelopment) {
                    console.log(`🔓 CORS - Développement: ${origin} autorisé`);
                    return callback(null, true);
                }

                // ✅ 3. En production, utiliser une liste d'origines autorisées
                const allowedOrigins: string[] = [
                    // Frontends locaux
                    "http://localhost:3000",
                    "http://localhost:3001",
                    "http://localhost:3002",
                    "http://localhost:3003",
                    // Backend local
                    "http://localhost:8000",
                    "http://localhost:8080",
                    // Frontends Render
                    "https://teach-frontend.onrender.com",
                    "https://teach-frontends.onrender.com",
                    // Frontends Vercel
                    "https://teach-frontend.vercel.app",
                    "https://teach-frontends.vercel.app",
                    // Domaines personnalisés (variables d'environnement)
                    process.env.FRONTEND_URL,
                    process.env.CLIENT_URL,
                    process.env.NEXT_PUBLIC_APP_URL,
                    process.env.VERCEL_URL,
                    // Render URLs par défaut
                    process.env.RENDER_EXTERNAL_URL,
                    // Netlify
                    process.env.NETLIFY_URL,
                    // Heroku
                    process.env.HEROKU_APP_NAME ? `https://${process.env.HEROKU_APP_NAME}.herokuapp.com` : null,
                ]
                    .filter(Boolean) // Supprimer les valeurs null/undefined
                    .filter((url): url is string => typeof url === 'string' && url.length > 0); // Garder uniquement les strings non vides

                // ✅ 4. Vérifier si l'origine est autorisée
                const isAllowed = allowedOrigins.some(allowed => {
                    if (!allowed) return false;
                    // Vérification exacte ou par préfixe
                    return origin === allowed || origin.startsWith(allowed) || allowed.startsWith(origin);
                });

                if (isAllowed) {
                    console.log(`✅ CORS - ${origin} autorisé`);
                    callback(null, true);
                } else {
                    console.warn(`⚠️ CORS bloqué pour l'origine: ${origin}`);
                    console.log('📋 Origines autorisées:', allowedOrigins.filter(Boolean));
                    callback(new Error('Not allowed by CORS'));
                }
            },
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
            allowedHeaders: [
                'Content-Type',
                'Authorization',
                'Accept',
                'Cookie',
                'X-Requested-With',
                'X-CSRF-Token',
                'X-Token-Refreshed',
                'X-Refresh-Token',
                'Access-Control-Allow-Origin',
                'Access-Control-Allow-Credentials',
                'Origin'
            ],
            exposedHeaders: [
                'Set-Cookie',
                'Authorization',
                'X-Token-Refreshed',
                'X-Refresh-Token',
                'Access-Control-Allow-Origin'
            ],
            maxAge: 86400, // 24 heures
            preflightContinue: false,
            optionsSuccessStatus: 204,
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
            
            // ✅ Gestion des erreurs de validation
            if (err.name === 'ValidationError' || err.isJoi) {
                res.status(400).json({
                    success: false,
                    message: err.message || 'Erreur de validation',
                    code: 'VALIDATION_ERROR',
                    details: err.details || err.errors
                });
                return;
            }
            
            // ✅ Gestion des erreurs de base de données
            if (err.code === 'ER_DUP_ENTRY' || err.code === '23505') {
                res.status(409).json({
                    success: false,
                    message: 'Ressource déjà existante',
                    code: 'DUPLICATE_ENTRY'
                });
                return;
            }
            
            // ✅ Erreur générique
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
║   🔒  CORS: ${process.env.NODE_ENV === 'development' ? 'Ouvert (dev)' : 'Restreint (prod)'}   ║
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