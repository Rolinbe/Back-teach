export interface OtpEntity {
  id: string;

  code: string;

  expiresAt: Date;

  attempts: number;

  userId: string;

  createdAt: Date;
}

