export interface JwtGateway {

    generateAccessToken(
        payload: object
    ): string;

    generateRefreshToken(
        payload: object
    ): string;

    verifyAccessToken<T>(
        token: string
    ): T;

    verifyRefreshToken<T>(
        token: string
    ): T;
}