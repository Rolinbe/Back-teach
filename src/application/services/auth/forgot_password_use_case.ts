import { AuthGateWay } from "@/domain/repositories/AuthGateway";
import { TokenService } from "@/infrastructure/security/token/token.service";
import { MailService } from "@/infrastructure/email/mail.service";

export class ForgotPasswordUseCase {
  constructor(
    private authGateway: AuthGateWay,
    private tokenService: TokenService,
    private mailService: MailService
  ) {}

  async execute(email: string) {
    const user = await this.authGateway.findByEmail(email);

    if (!user) {
      return true; // sécurité: ne pas révéler existence email
    }

    const token = this.tokenService.generateToken();
    const hashed = this.tokenService.hashToken(token);

    await this.authGateway.savePasswordResetToken(user.id, hashed);

    const resetLink = `https://app.com/reset-password?token=${token}`;

    await this.mailService.sendMail(
      user.email,
      "Reset Password",
      `Click here: ${resetLink}`
    );

    return true;
  }
}