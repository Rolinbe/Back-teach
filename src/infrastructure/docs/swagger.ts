


import swaggerJSDoc from "swagger-jsdoc";

export const swaggerOptions = {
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
                url: ["https://teach-backends.onrender.com/",
                        "http://localhost:8000"]
            },
        ],

        components: {
            securitySchemes: {

                cookieAuth: {
                    type: "apiKey",
                    in: "cookie",
                    name: "accessToken",
                },
            },
        },

        security: [
            {
                cookieAuth: []
            }
        ],
    },

    apis: [
        "./src/infrastructure/api/express/routes/**/*.ts",
    ],
};

export const swaggerSpec =
    swaggerJSDoc(swaggerOptions);