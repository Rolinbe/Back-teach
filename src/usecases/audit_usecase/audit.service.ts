// src/usecases/audit_usecase/audit.service.ts

import type { CreateAuditLogUseCase } from "./create.audit.usecase.js";

export interface AuditServiceInput {
  userId: string;
  action: string;
  cible?: string | null;
  ip?: string | null;
  details?: Record<string, any> | null;
}

export class AuditService {
  private constructor(private readonly createAuditLogUseCase: CreateAuditLogUseCase) {}

  public static create(createAuditLogUseCase: CreateAuditLogUseCase): AuditService {
    return new AuditService(createAuditLogUseCase);
  }

  public async log(input: AuditServiceInput): Promise<void> {
    try {
      await this.createAuditLogUseCase.execute(input);
    } catch (error: any) {
      console.error("⚠️ [AuditService] Échec de journalisation:", error.message);
    }
  }
}
