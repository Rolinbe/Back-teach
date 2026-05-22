import type { Request, Response } from "express";
import { RegisterUseCase } from "../../../../../usecases/auth_usecase/register.usecase.js";
import type{ RegisterInputDTO } from "../../../../../domain/dtos/auth.dtos.js";
import { HttpMethod, type Route } from "../route.js";

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags:
 *       - Users
 *
 *     security: []
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *
 *             required:
 *               - nom
 *               - prenom
 *               - dateNaissance
 *               - cin
 *               - adresse
 *               - email
 *               - password
 *               - volet
 *
 *             properties:
 *
 *               nom:
 *                 type: string
 *                 example: Bemazava
 *
 *               prenom:
 *                 type: string
 *                 example: Julio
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
 *               volet:
 *                 type: string
 *                 enum:
 *                   - BUSINESS
 *                   - ENTREPREUNARIAT
 *                 example: BUSINESS
 *
 *               adresse:
 *                 type: string
 *                 example: Andrainjato cité
 *
 *               email:
 *                 type: string
 *                 format: email
 *                 example: julio@gmail.com
 *
 *               pseudo:
 *                 type: string
 *                 nullable: true
 *                 example: julio123
 *
 *               telephone:
 *                 type: string
 *                 nullable: true
 *                 example: "0326632544"
 *
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "Teach@2026"
 *
 *     responses:
 *
 *       201:
 *         description: User created successfully
 *
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *
 *               properties:
 *
 *                 id:
 *                   type: string
 *                   example: 8f45d3b2-1a21-4c90-bf2d-48f5d8a2f521
 *
 *                 nom:
 *                   type: string
 *                   example: Bemazava
 *
 *                 prenom:
 *                   type: string
 *                   example: Julio
 *
 *                 dateNaissance:
 *                   type: string
 *                   nullable: true
 *                   example: 2002-02-21T00:00:00.000Z
 *
 *                 cin:
 *                   type: string
 *                   example: "71742665523"
 *
 *                 volet:
 *                   type: string
 *                   enum:
 *                     - BUSINESS
 *                     - ENTREPREUNARIAT
 *                   example: BUSINESS
 *
 *                 adresse:
 *                   type: string
 *                   example: Andrainjato cité
 *
 *                 email:
 *                   type: string
 *                   example: julio@gmail.com
 *
 *                 pseudo:
 *                   type: string
 *                   nullable: true
 *                   example: julio123
 *
 *                 telephone:
 *                   type: string
 *                   nullable: true
 *                   example: "0326632544"
 *
 *       400:
 *         description: Validation error
 *
 *       409:
 *         description: Email already exists
 */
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