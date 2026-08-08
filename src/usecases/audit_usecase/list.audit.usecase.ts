// src/usecases/audit_usecase/list.audit.usecase.ts

import type { AuditLogGateway, AuditLogFilters } from "../../domain/gateways/audit.gateway.js";

export class ListAuditLogsUseCase {
  private constructor(private readonly auditLogGateway: AuditLogGateway) {}

  public static create(auditLogGateway: AuditLogGateway): ListAuditLogsUseCase {
    return new ListAuditLogsUseCase(auditLogGateway);
  }

  public async execute(
    page = 1,
    limit = 20,
    filters: AuditLogFilters = {}
  ) {
    const safePage = Number.isInteger(page) && page > 0 ? page : 1;
    const safeLimit = Number.isInteger(limit) && limit > 0 && limit <= 200 ? limit : 20;
    const result = await this.auditLogGateway.list(safePage, safeLimit, filters);
    return {
      logs: result.logs.map((l) => l.toPublic()),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  }
}
