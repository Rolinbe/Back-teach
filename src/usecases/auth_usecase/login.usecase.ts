import type{ HashGateway }
from "../../domain/gateways/hash.gateway.js";

import type{ JwtGateway }
from "../../domain/gateways/jwt.gateway.js";

import type{ UserGateway }
from "../../domain/gateways/user_gateway.js";

export type LoginInputDto = {
    email: string;
    password: string;
};

export type LoginOutputDto = {
    accessToken: string;
    refreshToken: string;
};

export class LoginUsecase {

    private constructor(
        private readonly userGateway: UserGateway,
        private readonly hashGateway: HashGateway,
        private readonly jwtGateway: JwtGateway
    ) {}

    public static create(
        userGateway: UserGateway,
        hashGateway: HashGateway,
        jwtGateway: JwtGateway
    ) {
        return new LoginUsecase(
            userGateway,
            hashGateway,
            jwtGateway
        );
    }

    public async execute({
        email,
        password,
    }: LoginInputDto)
    : Promise<LoginOutputDto> {

        const user =
            await this.userGateway
                .findByEmail(email);

        if(!user){

            

            throw new Error(
                "Invalid credentials"
            );
        }

        const passwordMatch =
            await this.hashGateway.compare(
                password,
                user.password
            );

        if(!passwordMatch){

            throw new Error(
                "Invalid credentials"
            );
        }

        const payload = {

            sub: user.id,

            email: user.email,

            role: user.role,
        };

        const accessToken =
            this.jwtGateway
                .generateAccessToken(payload);

        const refreshToken =
            this.jwtGateway
                .generateRefreshToken(payload);

        return {
            accessToken,
            refreshToken,
        };
    }
}