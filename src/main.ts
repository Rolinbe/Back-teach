import { prisma }
from "./package/prisma/prisma.js";

import { ApiExpress }
from "./infrastructure/api/express/api.express.js";

import { UserRepositoryPrisma }
from "./infrastructure/repositories/user.repository.js";

import { Argon2Hasher }
from "./infrastructure/security/argon2-hasher.js";

import { JwtService }
from "./infrastructure/security/jwt.service.js";

// import { RedisService }
// from "./infrastructure/cache/redis.service.js";

import { RegisterUseCase }
from "./usecases/auth_usecase/register.usecase.js";

import { LoginUsecase }
from "./usecases/auth_usecase/login.usecase.js";

import { RefreshUsecase }
from "./usecases/auth_usecase/refresh.usecase.js";

import { LogoutUsecase }
from "./usecases/auth_usecase/logout.usecase.js";

import { RegisterUserRoute }
from "./infrastructure/api/express/routes/auth/register-user.route.js";

import { LoginRoute }
from "./infrastructure/api/express/routes/auth/login.route.js";

import { RefreshRoute }
from "./infrastructure/api/express/routes/auth/refresh.route.js";

import { LogoutRoute }
from "./infrastructure/api/express/routes/auth/logout.route.js";
import { GetProfileUsecase } from "./usecases/user_usecase/profile.usecase.js";
import { ProfileRoute } from "./infrastructure/api/express/routes/user/profil.route.js";
import { AdminRoute } from "./infrastructure/api/express/routes/user/admin.route.js";
import { FormationRepositoryPrisma } 
from "./infrastructure/repositories/formation.repository.js";
import { CreateFormationUseCase } from "./usecases/formaation_usecase/create.formation.usecase.js";
import { CreateFormationRoute } from "./infrastructure/api/express/routes/formation/create.formation.route.js";
import { seedSystemUsers } from "./startup/seed.js";


async function main() {

    try {

        console.log(
            "Starting app..."
        );

        // await seedSystemUsers();

        // REPOSITORY

        const userRepository =
            UserRepositoryPrisma
                .create(prisma);
        
        const profileUsecase =
        GetProfileUsecase.create(userRepository);

        const profileRoute =
            ProfileRoute.create(profileUsecase);

        const adminRoute =
            AdminRoute.create(profileUsecase);

        // SERVICES

        const hashService =
            Argon2Hasher.create();

        const jwtService =
            JwtService.create();

        // const redisService =
        //     RedisService.create();

        // USECASES

        const registerUsecase =
            RegisterUseCase.create(
                userRepository,
                hashService
            );

        const loginUsecase =
            LoginUsecase.create(
                userRepository,
                hashService,
                jwtService,
                // redisService
            );

        const refreshUsecase =
            RefreshUsecase.create(
                jwtService,
                // redisService
            );

        const logoutUsecase =
            LogoutUsecase.create(
                // redisService
            );

        // ROUTES

        const registerRoute =
            RegisterUserRoute.create(
                registerUsecase
            );

        const loginRoute =
            LoginRoute.create(
                loginUsecase
            );

        const refreshRoute =
            RefreshRoute.create(
                refreshUsecase
            );

        const logoutRoute =
            LogoutRoute.create(
                logoutUsecase
            );

        // API

        //For
       const formationRepository = FormationRepositoryPrisma.create(prisma)
       const createFormationUsecase = CreateFormationUseCase.create(formationRepository)
       const createFormationRoute = CreateFormationRoute.create(createFormationUsecase)

        const api =
     ApiExpress.create([
        registerRoute,
        loginRoute,
        refreshRoute,
        logoutRoute,
        profileRoute,
        adminRoute,
        createFormationRoute
    ]);


        const PORT = Number(process.env.PORT) || 8000;

        api.start(PORT);
        

        console.log(
            "SERVER RUNNING"
        );

    } catch(error) {

        console.error(
            "APPLICATION ERROR",
            error
        );
    }
}

main();