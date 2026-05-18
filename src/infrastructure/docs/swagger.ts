import swaggerJSDoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJSDoc({

    definition: {
        openapi: "3.0.0",

        info: {
            title: "Clean Architecture API",
            version: "1.0.0",
            description:
                "API professionnelle avec Clean Architecture",
        },

        servers: [
            {
                url: "http://localhost:8000",
            },
        ],
    },

    apis: [
        "./src/infrastructure/api/express/routes/**/*.ts",
    ],
});