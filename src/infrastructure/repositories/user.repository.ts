import { PrismaClient, type PrismaClientExtends } from "@prisma/client/extension";
import { User } from "../../domain/entities/User.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import type { RegisterInputDTO } from "../../domain/dtos/auth.dtos.js";
export class UserRepositoryPrisma implements UserGateway{
    private  constructor(private readonly prisma: PrismaClient){}
    findByEmailVerificationToken(token: string): Promise<User | null> {
        throw new Error("Method not implemented.");
    }
    findByPasswordResetToken(token: string): Promise<User | null> {
        throw new Error("Method not implemented.");
    }
    update(user: User): Promise<User> {
        throw new Error("Method not implemented.");
    }
    emailExist(email: string): Promise<Boolean> {
        throw new Error("Method not implemented.");
    }
    findAll(page: number, limit: number): Promise<{ users: User[]; total: number; }> {
        throw new Error("Method not implemented.");
    }
    list(): Promise<User[]> {
        throw new Error("Method not implemented.");
    }
    private toPersistence(user: User) {
  return {
    id: user.id,
    nom: user.nom,
    prenom: user.prenom,
    dateNaissance: user.dateNaissance,

    cin: user.cin,
    adresse: user.adresse,
    email: user.email.toLowerCase(),
    pseudo: user.pseudo,
    telephone: user.telephone,
    password: user.password,
  };
}


    public static create(prisma: PrismaClient){
        return new UserRepositoryPrisma(prisma)
    }


    public async save(user: User): Promise<User>{
        const users  = await this.prisma.user.create({
           
            data: this.toPersistence(user)

            
        })

       return User.reconstitute(users);
    }

public async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
        where: { email }
    });

    if (!user) return null;

    return User.reconstitute(user);
}

    public async findById(id: string): Promise<User | null> {
        const user = await this.prisma.user.findUnique({
            where: {
              id
            } 
        })

        if(!user) return null;
       

        return User.reconstitute(user)
        
    }
    

}


