import { PrismaClient, type PrismaClientExtends } from "@prisma/client/extension";
import { User } from "../../domain/entities/User.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import type { RegisterInputDTO } from "../../domain/dtos/AuthDTO.js";
export class UserRepositoryPrisma implements UserGateway{
    private  constructor(private readonly prisma: PrismaClient){}
    private toPersistence(user: User) {
  return {
    id: user.id,
    nom: user.nom,
    prenom: user.prenom,
    dateNaissance: user.dateNaissance,
    cin: user.cin,
    adresse: user.adresse,
    email: user.email,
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
        const user =  await this.prisma.user.findUnique({
            where:{
              email
            } 
        })
        

        return user
    }

    public async findById(id: string): Promise<User | null> {
        const user = this.prisma.user.findUnique({
            where: id
        })

        return user
        
    }
    

}


