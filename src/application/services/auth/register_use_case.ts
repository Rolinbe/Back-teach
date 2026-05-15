import { IUserRepository } from "@/domain/repositories/user.repository";
import { PasswordService } from "@/infrastructure/security/password/password.service";
import { AuthGateWay } from "@/domain/repositories/AuthGateway";


export class RegisterUseCase {
  constructor(
    private authGateway: AuthGateWay,
    private passwordService: PasswordService
  ) {}

  async execute(data: RegisterDTO) {
    const existingUser = await this.authGateway.findByEmail(data.email);

    if (existingUser) {
      throw new Error("User already exists");
    }

    const hashedPassword = await this.passwordService.hash(data.password);

    const user = await this.authGateway.register({
      ...data,
      password: hashedPassword,
    } as any);

    return user.toPublicJSON();
  }
}