// src/usecases/certificat_usecase/list.certificat.usecase.ts

import type { CertificatGateway } from "../../domain/gateways/certificat.gateway.js";

export class ListCertificatsUseCase {
  private constructor(private readonly certificatGateway: CertificatGateway) {}

  public static create(certificatGateway: CertificatGateway): ListCertificatsUseCase {
    return new ListCertificatsUseCase(certificatGateway);
  }

  public async execute(userId: string) {
    const certificats = await this.certificatGateway.listForUser(userId);
    return certificats.map((c) => c.toPublic());
  }
}
