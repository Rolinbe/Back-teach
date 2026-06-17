// src/domain/gateways/refresh-token.gateway.ts
// refresh.gateway.ts
export interface RefreshTokenData {
  id: string;
  tokenHash: string;
  userId: string;
  sessionId: string;
  deviceInfo?: string | null;  // Optionnel
  ipAddress?: string | null;   // Optionnel
  expiresAt: Date;
  revoked: boolean;
  revokedAt?: Date | null;
  revokedReason?: string | null;
  lastUsedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface RefreshTokenGateway {
  save(data: Omit<RefreshTokenData, 'createdAt' | 'updatedAt'>): Promise<RefreshTokenData>;
  findByTokenHash(tokenHash: string): Promise<RefreshTokenData | null>;
  findBySessionId(sessionId: string): Promise<RefreshTokenData | null>;
  findByUserId(userId: string): Promise<RefreshTokenData[]>;
  
  // ✅ NOUVELLE MÉTHODE pour la période de grâce
  findRevokedByHash(tokenHash: string): Promise<RefreshTokenData | null>;
  
  revoke(tokenId: string, reason?: string): Promise<void>;
  revokeAllUserTokens(userId: string, excludeSessionId?: string): Promise<void>;
  updateLastUsed(tokenId: string): Promise<void>;
  cleanupExpiredTokens(): Promise<number>;
}