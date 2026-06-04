// src/infrastructure/repositories/refresh-token.repository.prisma.ts
import { PrismaClient } from "@prisma/client";
import type { RefreshTokenGateway, RefreshTokenData } from "../../domain/gateways/refresh.gateway.js";

export class RefreshTokenRepositoryPrisma implements RefreshTokenGateway {
  private constructor(private readonly prisma: PrismaClient) {}

  public static create(prisma: PrismaClient) {
    return new RefreshTokenRepositoryPrisma(prisma);
  }

  async save(data: Omit<RefreshTokenData, 'createdAt' | 'updatedAt'>): Promise<RefreshTokenData> {
    const token = await this.prisma.refreshToken.create({
      data: {
        id: data.id,
        tokenHash: data.tokenHash,
        userId: data.userId,
        sessionId: data.sessionId,
        deviceInfo: data.deviceInfo ?? null,  // Convertir undefined en null
        ipAddress: data.ipAddress ?? null,    // Convertir undefined en null
        expiresAt: data.expiresAt,
        revoked: data.revoked,
        revokedAt: data.revokedAt ?? null,
        revokedReason: data.revokedReason ?? null,
        lastUsedAt: data.lastUsedAt
      }
    });
    return token as RefreshTokenData;
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshTokenData | null> {
    const token = await this.prisma.refreshToken.findUnique({
      where: { tokenHash }
    });
    return token as RefreshTokenData | null;
  }

  async findBySessionId(sessionId: string): Promise<RefreshTokenData | null> {
    const token = await this.prisma.refreshToken.findUnique({
      where: { sessionId }
    });
    return token as RefreshTokenData | null;
  }

  async findByUserId(userId: string): Promise<RefreshTokenData[]> {
    const tokens = await this.prisma.refreshToken.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    return tokens as RefreshTokenData[];
  }

  async revoke(tokenId: string, reason?: string): Promise<void> {
    await this.prisma.refreshToken.update({
      where: { id: tokenId },
      data: {
        revoked: true,
        revokedAt: new Date(),
        revokedReason: reason ?? null  // ← CORRECTION: undefined → null
      }
    });
  }

  async revokeAllUserTokens(userId: string, excludeSessionId?: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        ...(excludeSessionId && { sessionId: { not: excludeSessionId } })
      },
      data: {
        revoked: true,
        revokedAt: new Date(),
        revokedReason: "Revoked by user action"
      }
    });
  }

  async updateLastUsed(tokenId: string): Promise<void> {
    await this.prisma.refreshToken.update({
      where: { id: tokenId },
      data: { lastUsedAt: new Date() }
    });
  }

  async cleanupExpiredTokens(): Promise<number> {
    const result = await this.prisma.refreshToken.deleteMany({
      where: {
        expiresAt: { lt: new Date() }
      }
    });
    return result.count;
  }
}