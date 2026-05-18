import { prisma }
from "./package/prisma/prisma.js";

import { ApiExpress }
from "./infrastructure/api/express/api.express.js";

import { RegisterUseCase }
from "./usecases/auth_usecase/register.usecase.js";

import { LoginUsecase }
from "./usecases/auth_usecase/login.usecase.js";

import { UserRepositoryPrisma }
from "./infrastructure/repositories/user.repository.js";

import { RegisterUserRoute }
from "./infrastructure/api/express/routes/auth/register-user.route.js";

import { LoginRoute }
from "./infrastructure/api/express/routes/auth/login.route.js";

import { Argon2Hasher }
from "./infrastructure/security/argon2-hasher.js";

import { JwtService }
from "./infrastructure/security/jwt.service.js";

async function main() {

    try {

        console.log("🚀 Starting app...");

        // ─────────────────────────────
        // DATABASE
        // ─────────────────────────────

        console.log("1. Prisma...");

        // ─────────────────────────────
        // REPOSITORIES
        // ─────────────────────────────

        console.log("2. Repositories...");

        const userRepository =
            UserRepositoryPrisma
                .create(prisma);

        // ─────────────────────────────
        // SERVICES
        // ─────────────────────────────

        console.log("3. Services...");

        const hashService =
            Argon2Hasher.create();

        const jwtService =
            JwtService.create();

        // ─────────────────────────────
        // USECASES
        // ─────────────────────────────

        console.log("4. Usecases...");

        const registerUsecase =
            RegisterUseCase.create(
                userRepository,
                hashService
            );

        const loginUsecase =
            LoginUsecase.create(
                userRepository,
                hashService,
                jwtService
            );

        // ─────────────────────────────
        // ROUTES
        // ─────────────────────────────

        console.log("5. Routes...");

        const registerRoute =
            RegisterUserRoute.create(
                registerUsecase
            );

        const loginRoute =
            LoginRoute.create(
                loginUsecase
            );

        // ─────────────────────────────
        // API
        // ─────────────────────────────

        console.log("6. API...");

        const api =
            ApiExpress.create([
                registerRoute,
                loginRoute
            ]);

        // ─────────────────────────────
        // START SERVER
        // ─────────────────────────────

        console.log("7. Server...");

        api.start(8000);

        console.log(
            "✅ SERVER RUNNING"
        );

    } catch(error) {

        console.error(
            "❌ APPLICATION ERROR",
            error
        );
    }
}

main();