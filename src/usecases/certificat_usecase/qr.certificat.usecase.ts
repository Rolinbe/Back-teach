// src/usecases/certificat_usecase/qr.certificat.usecase.ts

import QRCode from "qrcode";
import type { CertificatGateway } from "../../domain/gateways/certificat.gateway.js";

export interface QrCertificatOutputDTO {
  buffer: Buffer;
  contentType: string;
  verifyUrl: string;
}

export class QrCertificatUseCase {
  private constructor(private readonly certificatGateway: CertificatGateway) {}

  public static create(certificatGateway: CertificatGateway): QrCertificatUseCase {
    return new QrCertificatUseCase(certificatGateway);
  }

  public async execute(code: string): Promise<QrCertificatOutputDTO> {
    if (!code) {
      throw new Error("Le code de vérification est requis");
    }
    const trimmed = code.trim().toUpperCase();
    const certificat = await this.certificatGateway.verifyByCode(trimmed);
    if (!certificat) {
      throw new Error("Aucun certificat trouvé pour ce code");
    }

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const verifyUrl = `${frontendUrl}/certificats/verifier?code=${encodeURIComponent(trimmed)}`;

    const buffer = await QRCode.toBuffer(verifyUrl, {
      type: "png",
      width: 400,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    });

    return {
      buffer,
      contentType: "image/png",
      verifyUrl,
    };
  }
}
