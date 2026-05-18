import type { Request, Response } from "express";
import { RegisterUseCase } from "../../../../../usecases/auth_usecase/register.usecase.js";
import type{ RegisterInputDTO } from "../../../../../domain/dtos/AuthDTO.js";
import { HttpMethod, type Route } from "../route.js";

/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Register a new user
 *     tags:
 *       - Users
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nom:
 *                 type: string
 *                 example: bemazava
 *
 *               prenom:
 *                 type: string
 *                 example: joe
 *
 *               dateNaissance:
 *                 type: string
 *                 format: date
 *                 example: 2002-02-21
 *
 *               cin:
 *                 type: string
 *                 example: "71742665523"
 *
 *               adresse:
 *                 type: string
 *                 example: Andrainjato cite
 *
 *               email:
 *                 type: string
 *                 example: julio@gmail.com
 *
 *               pseudo:
 *                 type: string
 *                 example: joe123
 *
 *               telephone:
 *                 type: string
 *                 example: "0326632544"
 *
 *               password:
 *                 type: string
 *                 example: "123456"
 *
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 nom:
 *                   type: string
 *                 prenom:
 *                   type: string
 *                 dateNaissance:
 *                   type: string
 *                   nullable: true
 *                 cin:
 *                   type: string
 *                 adresse:
 *                   type: string
 *                 email:
 *                   type: string
 *                 pseudo:
 *                   type: string
 *                   nullable: true
 *                 telephone:
 *                   type: string
 *                   nullable: true
 */
export class RegisterUserRoute implements Route {

    private constructor(
        private readonly path: string,
        private readonly method: HttpMethod,
        private readonly usecase: RegisterUseCase
    ) {}

    public static create(usecase: RegisterUseCase) {
        return new RegisterUserRoute(
            "/users/register",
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