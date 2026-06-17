// src/infrastructure/repositories/user.repository.ts

import { PrismaClient, Role, AccountStatus, Volet } from "@prisma/client";
import { User } from "../../domain/entities/User.js";
import type { UserGateway, UserQueryFilters, PaginatedUsersResult } from "../../domain/gateways/user_gateway.js";
import { withRetry, withRetrySilent, withRetryDefault } from "./prisma.util.js";

export class UserRepositoryPrisma implements UserGateway {
    private constructor(private readonly prisma: PrismaClient) {}

    public static create(prisma: PrismaClient): UserRepositoryPrisma {
        return new UserRepositoryPrisma(prisma);
    }

    async emailExist(email: string): Promise<boolean> {
        return withRetry(async () => {
            const user = await this.prisma.user.findUnique({
                where: { email: email.toLowerCase() },
                select: { id: true }
            });
            return user !== null;
        }, 3, `emailExist:${email}`);
    }

    async update(user: User): Promise<User> {
        return withRetry(async () => {
            const updatedUser = await this.prisma.user.update({
                where: { id: user.id },
                data: this.toPersistence(user)
            });
            return User.reconstitute(this.toDomain(updatedUser));
        }, 3, `update:${user.id}`);
    }

    async findByEmailVerificationToken(token: string): Promise<User | null> {
        return withRetrySilent(async () => {
            const user = await this.prisma.user.findFirst({
                where: { emailVerifToken: token }
            });
            return user ? User.reconstitute(this.toDomain(user)) : null;
        }, 3, `findByEmailVerificationToken`);
    }

    async findByPasswordResetToken(token: string): Promise<User | null> {
        return withRetrySilent(async () => {
            const user = await this.prisma.user.findFirst({
                where: { 
                    resetPassToken: token,
                    resetPassExpires: { gt: new Date() }
                }
            });
            return user ? User.reconstitute(this.toDomain(user)) : null;
        }, 3, `findByPasswordResetToken`);
    }

    async findAll(
        page: number = 1, 
        limit: number = 10, 
        filters: UserQueryFilters = {}
    ): Promise<PaginatedUsersResult> {
        return withRetry(async () => {
            const skip = (page - 1) * limit;
            const { search, role, statut, volet, sortBy = "createdAt", sortOrder = "desc" } = filters;

            const where: any = {};

            if (search) {
                where.OR = [
                    { nom: { contains: search, mode: "insensitive" } },
                    { prenom: { contains: search, mode: "insensitive" } },
                    { email: { contains: search, mode: "insensitive" } },
                    { pseudo: { contains: search, mode: "insensitive" } }
                ];
            }

            if (role) where.role = role;
            if (statut) where.statut = statut;
            if (volet) where.volet = volet;

            const [users, total] = await Promise.all([
                this.prisma.user.findMany({
                    where,
                    skip,
                    take: limit,
                    orderBy: { [sortBy]: sortOrder }
                }),
                this.prisma.user.count({ where })
            ]);

            return {
                users: users.map(user => User.reconstitute(this.toDomain(user))),
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            };
        }, 3, 'findAll');
    }

    async list(): Promise<User[]> {
        return withRetryDefault(
            async () => {
                const users = await this.prisma.user.findMany();
                return users.map(user => User.reconstitute(this.toDomain(user)));
            },
            [],
            3,
            'list'
        );
    }

    async save(user: User): Promise<User> {
        return withRetry(async () => {
            const createdUser = await this.prisma.user.create({
                data: this.toPersistence(user)
            });
            return User.reconstitute(this.toDomain(createdUser));
        }, 3, `save:${user.email}`);
    }

    async findByEmail(email: string): Promise<User | null> {
        return withRetrySilent(async () => {
            const user = await this.prisma.user.findUnique({
                where: { email: email.toLowerCase() }
            });
            if (!user) return null;
            return User.reconstitute(this.toDomain(user));
        }, 3, `findByEmail:${email}`);
    }

    async findById(id: string): Promise<User | null> {
        return withRetrySilent(async () => {
            const user = await this.prisma.user.findUnique({
                where: { id }
            });
            if (!user) return null;
            return User.reconstitute(this.toDomain(user));
        }, 3, `findById:${id}`);
    }

    async delete(userId: string): Promise<void> {
        return withRetry(async () => {
            await this.prisma.user.delete({
                where: { id: userId }
            });
        }, 3, `delete:${userId}`);
    }

    // ─────────────────────────────────────────
    // MÉTHODES PRIVÉES
    // ─────────────────────────────────────────

    private toPersistence(user: User): any {
        return {
            id: user.id,
            nom: user.nom,
            prenom: user.prenom,
            dateNaissance: user.dateNaissance ?? null,
            cin: user.cin ?? null,
            adresse: user.adresse ?? null,
            email: user.email.toLowerCase(),
            pseudo: user.pseudo ?? null,
            telephone: user.telephone ?? null,
            password: user.password,
            role: user.role as Role,
            statut: user.statut as AccountStatus,
            volet: user.volet as Volet,
            emailVerifie: user.emailVerifie ?? false,
            emailVerifToken: user.emailVerifToken ?? null,
            emailVerifExpires: user.emailVerifExpires ?? null,
            resetPassToken: user.resetPassToken ?? null,
            resetPassExpires: user.resetPassExpires ?? null,
            bio: user.bio ?? null,
            photoUrl: user.photoUrl ?? null,
            niveauGlobal: user.niveauGlobal ?? 0,
            noteMoyenne: user.noteMoyenne ?? null,
            derniereConnexion: user.derniereConnexion ?? null,
            derniereActivite: user.derniereActivite ?? null,
            loginAttempts: user.loginAttempts ?? 0,
            lockUntil: user.lockUntil ?? null,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        };
    }

    private toDomain(prismaUser: any) {
        return {
            id: prismaUser.id,
            email: prismaUser.email,
            nom: prismaUser.nom,
            prenom: prismaUser.prenom,
            pseudo: prismaUser.pseudo ?? null,
            telephone: prismaUser.telephone ?? null,
            adresse: prismaUser.adresse ?? null,
            cin: prismaUser.cin ?? null,
            password: prismaUser.password,
            role: prismaUser.role,
            statut: prismaUser.statut,
            emailVerifie: prismaUser.emailVerifie,
            emailVerifToken: prismaUser.emailVerifToken,
            emailVerifExpires: prismaUser.emailVerifExpires,
            resetPassToken: prismaUser.resetPassToken,
            resetPassExpires: prismaUser.resetPassExpires,
            bio: prismaUser.bio,
            photoUrl: prismaUser.photoUrl,
            dateNaissance: prismaUser.dateNaissance,
            niveauGlobal: prismaUser.niveauGlobal,
            noteMoyenne: prismaUser.noteMoyenne,
            derniereConnexion: prismaUser.derniereConnexion,
            derniereActivite: prismaUser.derniereActivite,
            loginAttempts: prismaUser.loginAttempts,
            lockUntil: prismaUser.lockUntil,
            createdAt: prismaUser.createdAt,
            updatedAt: prismaUser.updatedAt,
            volet: prismaUser.volet,
            progressions: prismaUser.progressions || []
        };
    }
}