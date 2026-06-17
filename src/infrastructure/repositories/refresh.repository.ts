// src/infrastructure/repositories/refresh-token.repository.prisma.ts

import { PrismaClient } from "@prisma/client";
import type { RefreshTokenGateway, RefreshTokenData } from "../../domain/gateways/refresh.gateway.js";
import { withRetry, withRetrySilent, withRetryDefault } from "./prisma.util.js";

export class RefreshTokenRepositoryPrisma implements RefreshTokenGateway {
    private constructor(private readonly prisma: PrismaClient) {}

    public static create(prisma: PrismaClient) {
        return new RefreshTokenRepositoryPrisma(prisma);
    }

    async save(data: Omit<RefreshTokenData, 'createdAt' | 'updatedAt'>): Promise<RefreshTokenData> {
        return withRetry(async () => {
            try {
                const token = await this.prisma.refreshToken.create({
                    data: {
                        id: data.id,
                        tokenHash: data.tokenHash,
                        userId: data.userId,
                        sessionId: data.sessionId,
                        deviceInfo: data.deviceInfo ?? null,
                        ipAddress: data.ipAddress ?? null,
                        expiresAt: data.expiresAt,
                        revoked: data.revoked,
                        revokedAt: data.revokedAt ?? null,
                        revokedReason: data.revokedReason ?? null,
                        lastUsedAt: data.lastUsedAt
                    }
                });
                return token as RefreshTokenData;
            } catch (error: any) {
                // ✅ Gestion de l'unicité de sessionId
                if (error.code === 'P2002' && error.meta?.target?.includes('sessionId')) {
                    console.log(`🔄 SessionId ${data.sessionId} existe déjà, mise à jour du token...`);
                    
                    const updated = await this.prisma.refreshToken.update({
                        where: { sessionId: data.sessionId },
                        data: {
                            tokenHash: data.tokenHash,
                            userId: data.userId,
                            deviceInfo: data.deviceInfo ?? null,
                            ipAddress: data.ipAddress ?? null,
                            expiresAt: data.expiresAt,
                            revoked: data.revoked,
                            revokedAt: data.revokedAt ?? null,
                            revokedReason: data.revokedReason ?? null,
                            lastUsedAt: data.lastUsedAt,
                            updatedAt: new Date()
                        }
                    });
                    return updated as RefreshTokenData;
                }
                throw error;
            }
        }, 3, `save:${data.sessionId.substring(0, 8)}`);
    }

    async findByTokenHash(tokenHash: string): Promise<RefreshTokenData | null> {
        return withRetrySilent(async () => {
            const token = await this.prisma.refreshToken.findUnique({
                where: { tokenHash }
            });
            return token as RefreshTokenData | null;
        }, 3, `findByTokenHash:${tokenHash.substring(0, 8)}`);
    }

    async findRevokedByHash(tokenHash: string): Promise<RefreshTokenData | null> {
        return withRetrySilent(async () => {
            const token = await this.prisma.refreshToken.findFirst({
                where: {
                    tokenHash: tokenHash,
                    revoked: true,
                    revokedAt: {
                        gte: new Date(Date.now() - 30000)
                    }
                }
            });
            return token as RefreshTokenData | null;
        }, 2, `findRevokedByHash`);
    }

    async findBySessionId(sessionId: string): Promise<RefreshTokenData | null> {
        return withRetrySilent(async () => {
            const token = await this.prisma.refreshToken.findUnique({
                where: { sessionId }
            });
            return token as RefreshTokenData | null;
        }, 3, `findBySessionId:${sessionId}`);
    }

    async findByUserId(userId: string): Promise<RefreshTokenData[]> {
        return withRetryDefault(
            async () => {
                const tokens = await this.prisma.refreshToken.findMany({
                    where: { 
                        userId,
                        revoked: false
                    },
                    orderBy: { createdAt: 'desc' }
                });
                return tokens as RefreshTokenData[];
            },
            [],
            3,
            `findByUserId:${userId}`
        );
    }

    async revoke(tokenId: string, reason?: string): Promise<void> {
        return withRetry(async () => {
            await this.prisma.refreshToken.update({
                where: { id: tokenId },
                data: {
                    revoked: true,
                    revokedAt: new Date(),
                    revokedReason: reason ?? null
                }
            });
        }, 3, `revoke:${tokenId}`);
    }

    async revokeAllUserTokens(userId: string, excludeSessionId?: string): Promise<void> {
        return withRetry(async () => {
            await this.prisma.refreshToken.updateMany({
                where: {
                    userId,
                    ...(excludeSessionId && { sessionId: { not: excludeSessionId } }),
                    revoked: false
                },
                data: {
                    revoked: true,
                    revokedAt: new Date(),
                    revokedReason: "Revoked by user action"
                }
            });
        }, 3, `revokeAllUserTokens:${userId}`);
    }

    async updateLastUsed(tokenId: string): Promise<void> {
        return withRetry(async () => {
            await this.prisma.refreshToken.update({
                where: { id: tokenId },
                data: { lastUsedAt: new Date() }
            });
        }, 3, `updateLastUsed:${tokenId}`);
    }

    async cleanupExpiredTokens(): Promise<number> {
        return withRetryDefault(
            async () => {
                const result = await this.prisma.refreshToken.deleteMany({
                    where: {
                        expiresAt: { lt: new Date() }
                    }
                });
                return result.count;
            },
            0,
            2,
            `cleanupExpiredTokens`
        );
    }
}