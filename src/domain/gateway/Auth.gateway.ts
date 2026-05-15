import { User } from "../entities/UserEntity.js";


export interface AuthGateWay{
    register(user: User): Promise<User[]>
    savePasswordResetToken(userId: string, token: string): Promise<void>;
    login(email:string, password: string): Promise<User>
    findByEmail(email: string): Promise<User | null>;

    findResetToken(token: string): Promise<any>;

    deleteResetToken(id: string): Promise<void>;

    updatePassword(userId: string, password: string): Promise<void>;
    findById(id: string): Promise<User | null>;

  update(user: User): Promise<User>;

  saveRefreshToken(
    userId: string,
    refreshToken: string
  ): Promise<void>;

  removeRefreshToken(userId: string): Promise<void>;
   
}