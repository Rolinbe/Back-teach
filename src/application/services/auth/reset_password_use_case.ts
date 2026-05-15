import { AuthGateWay } from "@/domain/repositories/AuthGateway";
import { PasswordService } from "@/infrastructure/security/password/password.service";
import { TokenService } from "@/infrastructure/security/token/token.service";

export class ResetPasswordUseCase {
  constructor(
    private authGateway: AuthGateWay,
    private passwordService: PasswordService,
    private tokenService: TokenService
  ) {}

  async execute(token: string, newPassword: string) {
    const hashedToken = this.tokenService.hashToken(token);

    const record = await this.authGateway.findResetToken(hashedToken);

    if (!record) {
      throw new Error("Invalid or expired token");
    }

    const hashedPassword = await this.passwordService.hash(newPassword);

    await this.authGateway.updatePassword(record.userId, hashedPassword);

    await this.authGateway.deleteResetToken(record.id);

    return true;
  }
}