// import { PrismaClient } from "@prisma/client";

// import { ApiExpress } from "./infrastructure/api/express/api.express";

// import { RegisterUserUsecase }
// from "./usecases/register-user/register-user.usecase";

// import { UserRepositoryPrisma }
// from "./infrastructure/repositories/user/user.repository.prisma";

// import { RegisterUserRoute }
// from "./infrastructure/api/express/routes/user/register-user.route";

// const prisma = new PrismaClient();

// const userRepository =
//     UserRepositoryPrisma.create(prisma);

// const registerUserUsecase =
//     RegisterUserUsecase.create(userRepository);

// const registerUserRoute =
//     RegisterUserRoute.create(registerUserUsecase);

// const api = ApiExpress.create([
//     registerUserRoute
// ]);

// api.start(8000);

import { prisma } from "./package/prisma/prisma";

import { ApiExpress } from "./infrastructure/api/express/api.express";
import { RegisterUseCase } from "./usecases/auth_usecase/register.usecase";
import { UserRepositoryPrisma } from "./infrastructure/repositories/user.repository";
import { RegisterUserRoute } from "./infrastructure/api/express/routes/auth/register-user.route";
import { Argon2Hasher } from "./infrastructure/security/argon2-hasher";

const hashService = new Argon2Hasher();



function main() {
  try {
    console.log("🚀 Starting app...");

    console.log("1. Prisma OK");

    console.log("2. Repository...");

    const userRepository =
      UserRepositoryPrisma.create(prisma);

    console.log("3. Usecase...");

    const registerUserUsecase =
    RegisterUseCase.create(userRepository, hashService);

    console.log("4. Route...");

    const registerUserRoute =
      RegisterUserRoute.create(registerUserUsecase);

    console.log("5. API init...");

    const api = ApiExpress.create([
      registerUserRoute
    ]);

    console.log("6. Starting server...");

    api.start(8000);

    console.log("✅ SERVER RUNNING");
  } catch (err) {
    console.error("❌ ERROR:", err);
  }
}

main();