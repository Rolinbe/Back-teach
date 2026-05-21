import { User } from "../entities/User.js";

export interface UserGateway{
    
    save(user:User): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    findById(id:string): Promise<User | null>;
    findByEmailVerificationToken(token: string): Promise<User | null>;
    findByPasswordResetToken(token: string): Promise<User | null>;
    update(user: User): Promise<User>
    emailExist(email:string): Promise<Boolean>;
    findAll(page: number, limit: number): Promise<{users: User[], total: number}>;
    list(): Promise<User[]>
    
}