import type { UserGateway } from "../../domain/gateways/user_gateway.js";

export class GetProfileUsecase {

    private constructor(
        private readonly userGateway: UserGateway
    ) {}

    public static create(userGateway: UserGateway) {
        return new GetProfileUsecase(userGateway);
    }

    public async execute(userId: string) {

        const user = await this.userGateway.findById(userId);

        if (!user) {
            throw new Error("User not found");
        }
        if(user.role == 'ABONNE'){
                 return user.toPublic();
        }
        else if(user.role == 'ADMIN' || 'MENTOR' || 'PEDAGOGIQUE' || 'FORMATEUR'){
            return user.toOtherPublic();

        }

       
    }
}