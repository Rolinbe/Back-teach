// src/infrastructure/repositories/enrollment.repository.prisma.ts

import { PrismaClient } from "@prisma/client";
import { EnrollmentData, EnrollmentGateway, EnrollmentWithProgress } from "../../domain/gateways/enrollement.gateway";
import { EnrollmentStatus, PaymentStatus } from "../../shared/constant";
import { Enrollment } from "../../domain/entities/Enrollement";
import { withRetry, withRetrySilent, withRetryDefault } from "./prisma.util.js";

export class EnrollmentRepositoryPrisma implements EnrollmentGateway {
    private constructor(private readonly prisma: PrismaClient) {}

    public static create(prisma: PrismaClient) {
        return new EnrollmentRepositoryPrisma(prisma);
    }

    private toPersistence(enrollment: Enrollment) {
        return {
            id: enrollment.id,
            userId: enrollment.userId,
            formationId: enrollment.formationId,
            enrolledAt: enrollment.enrolledAt,
            expiresAt: enrollment.expiresAt,
            lastAccessedAt: enrollment.lastAccessedAt,
            completedAt: enrollment.completedAt,
            status: enrollment.status as any,
            suspendedAt: enrollment.suspendedAt,
            suspendedReason: enrollment.suspendedReason ?? null,
            cancelledAt: enrollment.cancelledAt,
            cancelledReason: enrollment.cancelledReason ?? null,
            progressPercent: enrollment.progressPercent,
            certificateIssued: enrollment.certificateIssued,
            certificateUrl: enrollment.certificateUrl ?? null,
            paymentStatus: enrollment.paymentStatus as any,
            paymentMethod: enrollment.paymentMethod,
            amountPaid: enrollment.amountPaid,
            currency: enrollment.currency,
            transactionId: enrollment.transactionId ?? null,
            createdAt: enrollment.createdAt,
            updatedAt: enrollment.updatedAt
        };
    }

    private toDomain(raw: any): Enrollment {
        return Enrollment.reconstitute({
            id: raw.id,
            userId: raw.userId,
            formationId: raw.formationId,
            enrolledAt: raw.enrolledAt,
            expiresAt: raw.expiresAt ?? null,
            lastAccessedAt: raw.lastAccessedAt ?? null,
            completedAt: raw.completedAt ?? null,
            status: raw.status,
            suspendedAt: raw.suspendedAt ?? null,
            suspendedReason: raw.suspendedReason ?? null,
            cancelledAt: raw.cancelledAt ?? null,
            cancelledReason: raw.cancelledReason ?? null,
            progressPercent: raw.progressPercent ?? 0,
            certificateIssued: raw.certificateIssued ?? false,
            certificateUrl: raw.certificateUrl ?? null,
            paymentStatus: raw.paymentStatus,
            paymentMethod: raw.paymentMethod,
            amountPaid: raw.amountPaid ?? null,
            currency: raw.currency ?? null,
            transactionId: raw.transactionId ?? null,
            createdAt: raw.createdAt,
            updatedAt: raw.updatedAt
        });
    }

    // ─────────────────────────────────────────
    // MÉTHODES AVEC RETRY
    // ─────────────────────────────────────────

    public async create(enrollment: Enrollment): Promise<Enrollment> {
        return withRetry(async () => {
            const created = await this.prisma.enrollment.create({
                data: this.toPersistence(enrollment),
            });
            return this.toDomain(created);
        }, 3, `create:${enrollment.id.substring(0, 8)}`);
    }

    public async findById(id: string): Promise<EnrollmentData | null> {
        return withRetrySilent(async () => {
            const enrollment = await this.prisma.enrollment.findUnique({
                where: { id },
                include: {
                    formation: {
                        select: { id: true, titre: true }
                    }
                }
            });
            return enrollment ? this.toDomain(enrollment) as any : null;
        }, 3, `findById:${id}`);
    }

    public async update(enrollment: Enrollment): Promise<Enrollment> {
        return withRetry(async () => {
            const updated = await this.prisma.enrollment.update({
                where: { id: enrollment.id },
                data: this.toPersistence(enrollment),
                include: {
                    formation: {
                        select: { id: true, titre: true }
                    }
                }
            });
            return this.toDomain(updated);
        }, 3, `update:${enrollment.id}`);
    }

    public async findByUserAndFormation(userId: string, formationId: string): Promise<EnrollmentData | null> {
        return withRetrySilent(async () => {
            const enrollment = await this.prisma.enrollment.findFirst({
                where: { userId, formationId }
            });
            return enrollment ? this.toDomain(enrollment) as any : null;
        }, 3, `findByUserAndFormation:${userId.substring(0, 8)}`);
    }

    public async findByUser(userId: string, page: number = 1, limit: number = 10): Promise<{ enrollments: EnrollmentWithProgress[]; total: number }> {
        return withRetryDefault(
            async () => {
                const skip = (page - 1) * limit;
                
                const [enrollments, total] = await Promise.all([
                    this.prisma.enrollment.findMany({
                        where: { userId },
                        skip,
                        take: limit,
                        orderBy: { enrolledAt: 'desc' },
                        include: { formation: true }
                    }),
                    this.prisma.enrollment.count({ where: { userId } })
                ]);

                return {
                    enrollments: enrollments as any,
                    total
                };
            },
            { enrollments: [], total: 0 }, // Valeur par défaut
            3,
            `findByUser:${userId.substring(0, 8)}`
        );
    }

    public async findByFormation(formationId: string, page: number = 1, limit: number = 10): Promise<{ enrollments: EnrollmentData[]; total: number }> {
        return withRetryDefault(
            async () => {
                const skip = (page - 1) * limit;
                
                const [enrollments, total] = await Promise.all([
                    this.prisma.enrollment.findMany({
                        where: { formationId },
                        skip,
                        take: limit,
                        orderBy: { enrolledAt: 'desc' }
                    }),
                    this.prisma.enrollment.count({ where: { formationId } })
                ]);

                return {
                    enrollments: enrollments as any,
                    total
                };
            },
            { enrollments: [], total: 0 },
            3,
            `findByFormation:${formationId}`
        );
    }

    public async findByPaymentStatus(
        paymentStatus: string,
        page: number = 1,
        limit: number = 20
    ): Promise<{ enrollments: EnrollmentData[]; total: number }> {
        return withRetryDefault(
            async () => {
                const skip = (page - 1) * limit;
                
                const [enrollments, total] = await Promise.all([
                    this.prisma.enrollment.findMany({
                        where: { paymentStatus: paymentStatus as any },
                        skip,
                        take: limit,
                        orderBy: { enrolledAt: 'desc' },
                        include: {
                            formation: {
                                select: { id: true, titre: true }
                            }
                        }
                    }),
                    this.prisma.enrollment.count({
                        where: { paymentStatus: paymentStatus as any }
                    })
                ]);

                return {
                    enrollments: enrollments as any,
                    total
                };
            },
            { enrollments: [], total: 0 },
            3,
            `findByPaymentStatus:${paymentStatus}`
        );
    }

    public async updateStatus(enrollmentId: string, status: string, reason?: string): Promise<EnrollmentData> {
        return withRetry(async () => {
            const data: any = { status: status as any };
            
            if (status === "COMPLETED") {
                data.completedAt = new Date();
            } else if (status === "CANCELLED") {
                data.cancelledAt = new Date();
                data.cancelledReason = reason ?? null;
            } else if (status === "SUSPENDED") {
                data.suspendedAt = new Date();
                data.suspendedReason = reason ?? null;
            }
            
            const updated = await this.prisma.enrollment.update({
                where: { id: enrollmentId },
                data
            });
            
            return this.toDomain(updated) as any;
        }, 3, `updateStatus:${enrollmentId}`);
    }

    public async cancel(userId: string, formationId: string, reason?: string): Promise<void> {
        return withRetry(async () => {
            await this.prisma.enrollment.updateMany({
                where: { userId, formationId },
                data: {
                    status: "CANCELLED" as any,
                    cancelledAt: new Date(),
                    cancelledReason: reason ?? null
                }
            });
        }, 3, `cancel:${userId.substring(0, 8)}`);
    }

    public async isEnrolled(userId: string, formationId: string): Promise<boolean> {
        return withRetryDefault(
            async () => {
                const count = await this.prisma.enrollment.count({
                    where: {
                        userId,
                        formationId,
                        status: { not: "CANCELLED" as any }
                    }
                });
                return count > 0;
            },
            false, // Valeur par défaut si erreur
            2,
            `isEnrolled:${userId.substring(0, 8)}`
        );
    }

    public async countEnrolledByFormation(formationId: string): Promise<number> {
        return withRetryDefault(
            async () => {
                return this.prisma.enrollment.count({
                    where: {
                        formationId,
                        status: { not: "CANCELLED" as any }
                    }
                });
            },
            0, // Valeur par défaut si erreur
            2,
            `countEnrolledByFormation:${formationId}`
        );
    }
}