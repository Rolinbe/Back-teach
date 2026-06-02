// main.ts

import { prisma } from "./package/prisma/prisma.js";

import { ApiExpress } from "./infrastructure/api/express/api.express.js";

// AUTH / USERS
import { UserRepositoryPrisma } from "./infrastructure/repositories/user.repository.js";
import { Argon2Hasher } from "./infrastructure/security/argon2-hasher.js";
import { JwtService } from "./infrastructure/security/jwt.service.js";
import { UpdateFormationUseCase } from "./usecases/formaation_usecase/update.formation.usecase.js";
import { UpdateFormationRoute } from "./infrastructure/api/express/routes/formation/update.formation.route.js";

import { RegisterUseCase } from "./usecases/auth_usecase/register.usecase.js";
import { LoginUsecase } from "./usecases/auth_usecase/login.usecase.js";
import { RefreshUsecase } from "./usecases/auth_usecase/refresh.usecase.js";
import { LogoutUsecase } from "./usecases/auth_usecase/logout.usecase.js";

import { CreateModuleUseCase } from "./usecases/module_usecase/create_module_usecase.js";

import { CreateModuleRoute } from "./infrastructure/api/express/routes/module/create.module.route.js";
import { ModuleRepositoryPrisma } from "./infrastructure/repositories/module.repository.js";

import { RegisterUserRoute } from "./infrastructure/api/express/routes/auth/register-user.route.js";
import { LoginRoute } from "./infrastructure/api/express/routes/auth/login.route.js";
import { RefreshRoute } from "./infrastructure/api/express/routes/auth/refresh.route.js";
import { LogoutRoute } from "./infrastructure/api/express/routes/auth/logout.route.js";

import { ProfileRoute } from "./infrastructure/api/express/routes/user/profil.route.js";
import { AdminRoute } from "./infrastructure/api/express/routes/user/admin.route.js";

// FORMATION
import { FormationRepositoryPrisma } from "./infrastructure/repositories/formation.repository.js";
import { CreateFormationUseCase } from "./usecases/formaation_usecase/create.formation.usecase.js";
import { CreateFormationRoute } from "./infrastructure/api/express/routes/formation/create.formation.route.js";
import { ListFormationUseCase } from "./usecases/formaation_usecase/list.formation.usecase.js";
import { ListFormationRoute } from "./infrastructure/api/express/routes/formation/list.formation.route.js";
import { GetDetailFormationUseCase } from "./usecases/formaation_usecase/detail.formation.usecase.js";

import { DetailFormationRoute } from "./infrastructure/api/express/routes/formation/detail.formation.route.js";
import { GetProfileUsecase } from "./usecases/user_usecase/profile.usecase.js";
import { DeleteFormationUseCase } from "./usecases/formaation_usecase/delete.formation.usecase.js";
import { DeleteFormationRoute } from "./infrastructure/api/express/routes/formation/delete.formation.route.js";
import { ListModuleUseCase } from "./usecases/module_usecase/list.module.usecase.js";
import { ListModuleRoute } from "./infrastructure/api/express/routes/module/list.module.route.js";
import { GetDetailModuleUseCase } from "./usecases/module_usecase/detail.module.usecase.js";
import { DetailModuleRoute } from "./infrastructure/api/express/routes/module/detail.module.route.js";
import { UpdateModuleUseCase } from "./usecases/module_usecase/update.module.usecase.js";
import { UpdateModuleRoute } from "./infrastructure/api/express/routes/module/update.module.route.js";
import { DeleteModuleUseCase } from "./usecases/module_usecase/delete.module.usecase.js";
import { DeleteModuleRoute } from "./infrastructure/api/express/routes/module/delete.module.route.js";
import { SupportRepositoryPrisma } from "./infrastructure/repositories/support.repository.js";
import { CreateSupportUseCase } from "./usecases/support_usecase/support.usecase.js";
import { CreateSupportRoute } from "./infrastructure/api/express/routes/support/add.support.route.js";
import { ListSupportUsecase } from "./usecases/support_usecase/list.support.usecase.js";
import { ListSupportRoute } from "./infrastructure/api/express/routes/support/list.support.route.js";

async function main() {

    try {

        console.log("Starting app...");

        // ─────────────────────────────
        // REPOSITORIES
        // ─────────────────────────────
        const userRepository = UserRepositoryPrisma.create(prisma);
        const formationRepository = FormationRepositoryPrisma.create(prisma);
        const moduleRepository = ModuleRepositoryPrisma.create(prisma);
        const supportRepository = SupportRepositoryPrisma.create(prisma);




        

        // ─────────────────────────────
        // SERVICES
        // ─────────────────────────────
        const hashService = Argon2Hasher.create();
        const jwtService = JwtService.create();

        // ─────────────────────────────
        // USECASES AUTH
        // ─────────────────────────────
        const registerUsecase = RegisterUseCase.create(userRepository, hashService);
        const loginUsecase = LoginUsecase.create(userRepository, hashService, jwtService);
        const refreshUsecase = RefreshUsecase.create(jwtService);
        const logoutUsecase = LogoutUsecase.create();
        const detailFormationUsecase =
        GetDetailFormationUseCase.create(formationRepository);
        const detailModuleUsecase = GetDetailModuleUseCase.create(moduleRepository);
        const updateModuleUseCase  = UpdateModuleUseCase.create(moduleRepository);

        const updateModuleRoute = UpdateModuleRoute.create(updateModuleUseCase)
        const updateFormationUsecase =
                      UpdateFormationUseCase.create(formationRepository);
        const listSupportUseCase = ListSupportUsecase.create(supportRepository);
        const deleteFormationUsecase = DeleteFormationUseCase.create(formationRepository)
        const updateFormationRoute =
        UpdateFormationRoute.create(updateFormationUsecase);
        const detailFormationRoute =
    DetailFormationRoute.create(detailFormationUsecase);
        const deleteFormationRoute = DeleteFormationRoute.create(deleteFormationUsecase)
        const detailModuleRoute = DetailModuleRoute.create(detailModuleUsecase)
        const deleteModuleUseCase = DeleteModuleUseCase.create(moduleRepository)
        const deletemoduleroute = DeleteModuleRoute.create(deleteModuleUseCase)
        const listSupportRoute = ListSupportRoute.create(listSupportUseCase)
        // ─────────────────────────────
        // USECASES FORMATION
        // ─────────────────────────────
        const createFormationUsecase =
            CreateFormationUseCase.create(formationRepository);

        const listFormationUsecase =
            ListFormationUseCase.create(formationRepository);
            const getProfileUsecase = GetProfileUsecase.create(userRepository);
        const createModuleUsecase =
  CreateModuleUseCase.create(moduleRepository);
     const listModuleUsecase = ListModuleUseCase.create(moduleRepository);

     const listModuleRoute = ListModuleRoute.create(listModuleUsecase)
     const addSupportUseCase = CreateSupportUseCase.create(supportRepository, moduleRepository)
     const addSupportRoute = CreateSupportRoute.create(addSupportUseCase)



        // ─────────────────────────────
        // ROUTES AUTH
        // ─────────────────────────────
        const registerRoute = RegisterUserRoute.create(registerUsecase);
        const loginRoute = LoginRoute.create(loginUsecase);
        const refreshRoute = RefreshRoute.create(refreshUsecase);
        const logoutRoute = LogoutRoute.create(logoutUsecase);


        // ─────────────────────────────
        // ROUTES USER
        // ─────────────────────────────
        const profileRoute = ProfileRoute.create(getProfileUsecase);
        const adminRoute = AdminRoute.create(userRepository as any);

        // ─────────────────────────────
        // ROUTES FORMATION
        // ─────────────────────────────
        const createFormationRoute =
            CreateFormationRoute.create(createFormationUsecase);

        const listFormationRoute =
            ListFormationRoute.create(listFormationUsecase);
        
        const createModuleRoute =
  CreateModuleRoute.create(createModuleUsecase);

        // ─────────────────────────────
        // API BOOTSTRAP
        // ─────────────────────────────
        const api = ApiExpress.create([
            registerRoute,
            loginRoute,
            refreshRoute,
            logoutRoute,
            profileRoute,
            adminRoute,
         //Formations
            createFormationRoute,
            listFormationRoute,
            updateFormationRoute,
            detailFormationRoute,
            deleteFormationRoute, // ✅ AJOUT IMPORTANT
        //Module
            createModuleRoute,
            listModuleRoute,
            detailModuleRoute,
            updateModuleRoute,
            deletemoduleroute,
        //support
            addSupportRoute,
            listSupportRoute
            
        ]);

        const PORT = Number(process.env.PORT) || 8000;
        api.start(PORT);

        console.log("SERVER RUNNING");

    } catch (error) {
        console.error("APPLICATION ERROR", error);
    }
}

main();