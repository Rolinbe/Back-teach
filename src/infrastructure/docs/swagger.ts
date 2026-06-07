// src/infrastructure/api/express/swagger/config.ts
import swaggerJSDoc from "swagger-jsdoc";

const isProd = process.env.NODE_ENV === "production";

export const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Clean Architecture API",
            version: "1.0.0",
            description: "API professionnelle avec Clean Architecture",
        },
        servers: [
            {
                url: isProd
                    ? "https://teach-backends.onrender.com"
                    : "http://localhost:8000",
                description: isProd ? "Production" : "Development",
            }
        ],
        components: {
            securitySchemes: {
                cookieAuth: {
                    type: "apiKey",
                    in: "cookie",
                    name: "refreshToken", // Changé de accessToken à refreshToken
                    description: "Refresh token cookie"
                },
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Access token JWT"
                }
            },
        },
        security: [{ cookieAuth: [] }],
    },
    apis: [
        "./src/infrastructure/api/express/routes/**/*.ts",
    ],
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);

// Configuration UI pour Swagger avec support cookies
export const swaggerUiOptions = {
    swaggerOptions: {
        withCredentials: true,
        requestInterceptor: (req: any) => {
            // Récupérer les cookies du document
            const cookies = document.cookie;
            if (cookies) {
                req.headers.Cookie = cookies;
            }
            return req;
        },
        responseInterceptor: (res: any) => {
            // Capturer les Set-Cookie headers et les stocker
            const setCookie = res.headers.get('Set-Cookie');
            if (setCookie) {
                setCookie.split(',').forEach((cookie: string) => {
                    document.cookie = cookie;
                });
            }
            return res;
        }
    },
};