import { AuthGateWay } from "@/domain/repositories/AuthGateway";
import { JWTService } from "@/infrastructure/security/jwt/jwt.service";

export class RefreshTokenUseCase {
  constructor(
    private authGateway: AuthGateWay,
    private jwtService: JWTService
  ) {}

  async execute(refreshToken: string) {
    const payload = this.jwtService.verifyRefreshToken(refreshToken);

    const user = await this.authGateway.findById(payload.userId);

    if (!user) {
      throw new Error("User not found");
    }

    const newAccessToken = this.jwtService.generateAccessToken({
      userId: user.id,
      email: user.email,
    });

    return { accessToken: newAccessToken };
  }
}