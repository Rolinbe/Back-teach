import type { Request, Response } from "express";
import { RegisterUseCase } from "../../../../../usecases/auth_usecase/register.usecase.js";
import type{ RegisterInputDTO } from "../../../../../domain/dtos/auth.dtos.js";
import { HttpMethod, type Route } from "../route.js";

export class RegisterUserRoute implements Route {

    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: RegisterUseCase
    ) {}

    public static create(usecase: RegisterUseCase) {
        return new RegisterUserRoute(
            "/auth/register",
            HttpMethod.POST,
            usecase
        );
    }

    public getHandler() {
        return async (request: Request, response: Response): Promise<void> => {

            const input: RegisterInputDTO = request.body;

            try{
            const output = await this.usecase.execute(input);

             response.status(201).json(output);
            }catch(error:any){

                response.status(400).json({
                    error: error.message
                })
            }

            
        };
    }

    public getPath(): string {
        return this.path;
    }

    public getMethod(): HttpMethod {
        return this.method;
    }
}