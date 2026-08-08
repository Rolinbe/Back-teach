// src/usecases/certificat_usecase/verify.certificat.usecase.ts

import type { CertificatGateway } from "../../domain/gateways/certificat.gateway.js";

export class VerifyCertificatUseCase {
  private constructor(private readonly certificatGateway: CertificatGateway) {}

  public static create(certificatGateway: CertificatGateway): VerifyCertificatUseCase {
    return new VerifyCertificatUseCase(certificatGateway);
  }

  public async execute(code: string) {
    if (!code) {
      throw new Error("Le code de vérification est requis");
    }
    const certificat = await this.certificatGateway.verifyByCode(code.trim().toUpperCase());
    if (!certificat) {
      return {
        valide: false,
        message: "Aucun certificat trouvé pour ce code",
      };
    }
    return {
      valide: true,
      data: certificat.toPublic(),
    };
  }
}
