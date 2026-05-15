import { AuthGateWay } from "../../../domain/gateway/Auth.gateway.js";

export class LogoutUseCase {
  constructor(private authGateway: AuthGateWay) {}

  async execute(userId: string) {
    await this.authGateway.removeRefreshToken(userId);

    return true;
  }
}