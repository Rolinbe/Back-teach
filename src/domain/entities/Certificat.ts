// src/domain/entities/Certificat.ts
import crypto from "crypto";

export interface CertificatProps {
  id: string;
  userId: string;
  formationId: string;
  enrollmentId: string;
  code: string;
  hash: string;
  dateEmission: Date;
  pdfUrl: string | null;
  createdAt: Date;
  formationTitre?: string | null;
  nomComplet?: string | null;
}

export class Certificat {
  private constructor(private readonly props: CertificatProps) {}

  public static create(input: {
    userId: string;
    formationId: string;
    enrollmentId: string;
  }): Certificat {
    if (!input.userId || !input.formationId || !input.enrollmentId) {
      throw new Error("Données du certificat incomplètes");
    }

    const code = this.generateCode();
    const hash = crypto.createHash("sha256").update(code).digest("hex");

    return new Certificat({
      id: crypto.randomUUID(),
      userId: input.userId,
      formationId: input.formationId,
      enrollmentId: input.enrollmentId,
      code,
      hash,
      dateEmission: new Date(),
      pdfUrl: null,
      createdAt: new Date(),
    });
  }

  private static generateCode(): string {
    const base = crypto.randomBytes(8).toString("hex").toUpperCase();
    return `TEACH-${base.slice(0, 4)}-${base.slice(4, 8)}-${base.slice(8, 12)}-${base.slice(12, 16)}`;
  }

  public static reconstitute(props: CertificatProps): Certificat {
    return new Certificat(props);
  }

  get id() { return this.props.id; }
  get userId() { return this.props.userId; }
  get formationId() { return this.props.formationId; }
  get enrollmentId() { return this.props.enrollmentId; }
  get code() { return this.props.code; }
  get hash() { return this.props.hash; }
  get dateEmission() { return this.props.dateEmission; }
  get pdfUrl() { return this.props.pdfUrl; }
  get createdAt() { return this.props.createdAt; }

  public toPublic() {
    return {
      id: this.props.id,
      formationId: this.props.formationId,
      formationTitre: this.props.formationTitre ?? null,
      nomComplet: this.props.nomComplet ?? null,
      code: this.props.code,
      dateEmission: this.props.dateEmission,
      pdfUrl: this.props.pdfUrl,
    };
  }
}
