import type { AuthGateWay } from "../../../domain/gateway/Auth.gateway.js";
import  { PasswordService } from "../../../infrastructure/security/password/password.service";
import { JWTService } from "@/infrastructure/security/jwt/jwt.service";

import type { loginDTO } from "../../../domain/dto/Auth_dtos.js";

export class LoginUseCase {
  constructor(
    private authGateway: AuthGateWay,
    private passwordService: PasswordService,
    private jwtService: JWTService
  ) {}

  async execute(data: loginDTO) {
    const user = await this.authGateway.findByEmail(data.email);

    if (!user) {
      throw new Error("Invalid credentials");
    }

    if (!user.canLogin()) {
      throw new Error("User not allowed to login");
    }

    const isPasswordValid = await this.passwordService.compare(
      data.password,
      user.password
    );

    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    const updatedUser = user.recordSuccessLogin();

    await this.authGateway.update(updatedUser);

    const accessToken = this.jwtService.generateAccessToken({
      userId: user.id,
      email: user.email,
    });

    const refreshToken = this.jwtService.generateRefreshToken({
      userId: user.id,
      email: user.email,
    });

    await this.authGateway.saveRefreshToken(user.id, refreshToken);

    return {
      user: updatedUser.toPublicJSON(),
      accessToken,
      refreshToken,
    };
  }
}