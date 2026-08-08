// src/domain/entities/AuditLog.ts
import crypto from "crypto";

export interface AuditLogProps {
  id: string;
  userId: string;
  action: string;
  cible?: string | null;
  ip?: string | null;
  details?: Record<string, any> | null;
  createdAt: Date;
}

export class AuditLog {
  private constructor(private readonly props: AuditLogProps) {}

  public static create(input: {
    userId: string;
    action: string;
    cible?: string | null;
    ip?: string | null;
    details?: Record<string, any> | null;
  }): AuditLog {
    if (!input.userId) {
      throw new Error("L'utilisateur est requis");
    }
    if (!input.action || input.action.trim().length < 2) {
      throw new Error("L'action est requise");
    }

    return new AuditLog({
      id: crypto.randomUUID(),
      userId: input.userId,
      action: input.action.trim().toUpperCase(),
      cible: input.cible?.trim() || null,
      ip: input.ip?.trim() || null,
      details: input.details ?? null,
      createdAt: new Date(),
    });
  }

  public static reconstitute(props: AuditLogProps): AuditLog {
    return new AuditLog(props);
  }

  get id() { return this.props.id; }
  get userId() { return this.props.userId; }
  get action() { return this.props.action; }
  get cible() { return this.props.cible; }
  get ip() { return this.props.ip; }
  get details() { return this.props.details; }
  get createdAt() { return this.props.createdAt; }

  public toPublic() {
    return {
      id: this.props.id,
      userId: this.props.userId,
      action: this.props.action,
      cible: this.props.cible,
      ip: this.props.ip,
      details: this.props.details,
      createdAt: this.props.createdAt,
    };
  }
}
