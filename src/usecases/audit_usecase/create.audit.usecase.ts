// src/usecases/audit_usecase/create.audit.usecase.ts

import { AuditLog } from "../../domain/entities/AuditLog.js";
import type { AuditLogGateway } from "../../domain/gateways/audit.gateway.js";

export interface CreateAuditLogInputDTO {
  userId: string;
  action: string;
  cible?: string | null;
  ip?: string | null;
  details?: Record<string, any> | null;
}

export class CreateAuditLogUseCase {
  private constructor(private readonly auditLogGateway: AuditLogGateway) {}

  public static create(auditLogGateway: AuditLogGateway): CreateAuditLogUseCase {
    return new CreateAuditLogUseCase(auditLogGateway);
  }

  public async execute(dto: CreateAuditLogInputDTO) {
    const log = AuditLog.create(dto);
    const saved = await this.auditLogGateway.save(log);
    return saved.toPublic();
  }
}
