

export interface IUserService{
    hash(plain_password: string): Promise<string>;
    verify(hashed_password:string, plain_password:string): Promise<boolean>;
}
export interface ITokenService{
    generateAccessToken(payload: TokenPayload): string;

    generateRefreshToken(payload: TokenPayload):string;

    generateSecureToken(): string;
    verifyAccessToken(token: string): TokenPayload;
    verifyRefreshToken(token:string): TokenPayload;

}

export interface  IEmailService{

    sendEmailVerification(to:string,nom:string,verificationToken:string): Promise<void>;
    sendPasswordReset(to:string,nom:string, resetToken:string): Promise<void>;
    sendwelcome(to:string,nom:string): Promise<void>

}

export interface ICacheService{
    set(key: string, value:string, ttlSeconds?:number): Promise<void>
    get(key: string): Promise<void>;
    delete(key:string): Promise<void>;
    exists(key:string): Promise<boolean>;
}

export interface TokenPayload{
    userId: string;
    email:string;
    role: string;
}