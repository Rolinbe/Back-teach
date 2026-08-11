// src/usecases/auth_usecase/login.usecase.ts

import crypto from "crypto";
import type { HashGateway } from "../../domain/gateways/hash.gateway.js";
import type { JwtGateway } from "../../domain/gateways/jwt.gateway.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import type { RefreshTokenGateway } from "../../domain/gateways/refresh.gateway.js";
import { hashToken } from "../../infrastructure/security/token.utils.js";

export type LoginInputDto = {
    email: string;
    password: string;
    deviceInfo?: string | null;
    ipAddress?: string | null;
};

export type LoginOutputDto = {
    user: {
        id: string;
        email: string;
        role: string;
        statut: string;
        volet: string;
        nom?: string;
        prenom?: string;
        photoUrl?: string | null;
    };
    accessToken: string;
    refreshToken: string;
    sessionId: string;
};

export class LoginUsecase {
    private constructor(
        private readonly userGateway: UserGateway,
        private readonly hashGateway: HashGateway,
        private readonly jwtGateway: JwtGateway,
        private readonly refreshTokenGateway: RefreshTokenGateway
    ) {}

    public static create(
        userGateway: UserGateway,
        hashGateway: HashGateway,
        jwtGateway: JwtGateway,
        refreshTokenGateway: RefreshTokenGateway
    ) {
        return new LoginUsecase(userGateway, hashGateway, jwtGateway, refreshTokenGateway);
    }

    public async execute({
        email,
        password,
        deviceInfo,
        ipAddress
    }: LoginInputDto): Promise<LoginOutputDto> {
        try {
            console.log(`🔍 [Login] Tentative pour: ${email}`);

            // 1. Vérifier l'utilisateur
            const user = await this.userGateway.findByEmail(email);
            if (!user) {
                console.warn(`❌ [Login] Utilisateur non trouvé: ${email}`);
                throw new Error("Identifiants invalides");
            }

            // 2. Vérifier le mot de passe
            const passwordMatch = await this.hashGateway.compare(password, user.password);
            if (!passwordMatch) {
                console.warn(`❌ [Login] Mot de passe invalide pour: ${email}`);
                throw new Error("Identifiants invalides");
            }

            // 2bis. Vérifier le statut du compte (suspension / bannissement / blocage)
            if (user.statut !== "ACTIF") {
                const messages: Record<string, string> = {
                    SUSPENDU: "Compte suspendu. Contactez l'administrateur.",
                    BANNI: "Compte banni. Accès refusé.",
                    BLOQUE: "Compte bloqué. Contactez l'administrateur.",
                    INACTIF: "Compte inactif. Contactez l'administrateur."
                };
                console.warn(`⛔ [Login] Compte refusé (${user.statut}) pour: ${email}`);
                throw new Error(messages[user.statut] || "Compte non actif");
            }

            console.log(`✅ [Login] Utilisateur authentifié: ${user.id}`);

            // 3. Nettoyer les tokens expirés
            await this.refreshTokenGateway.cleanupExpiredTokens();

            // 4. Créer la session
            const sessionId = crypto.randomUUID();
            const payload = {
                sub: user.id,
                email: user.email,
                role: user.role,
                sid: sessionId
            };

            // 5. Générer les tokens
            const accessToken = this.jwtGateway.generateAccessToken(payload);
            const refreshToken = this.jwtGateway.generateRefreshToken(payload);
            
            // 6. Hasher et stocker le refresh token
            const tokenHash = hashToken(refreshToken);
            
            await this.refreshTokenGateway.save({
                id: crypto.randomUUID(),
                tokenHash: tokenHash,
                userId: user.id,
                sessionId: sessionId,
                deviceInfo: deviceInfo || null,
                ipAddress: ipAddress || null,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                revoked: false,
                revokedAt: null,
                revokedReason: null,
                lastUsedAt: new Date()
            });

            console.log(`✅ [Login] Tokens générés pour ${user.id}`);

            // 7. Retourner les données
            return {
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    statut: user.statut,
                    volet: user.volet,
                    nom: user.nom,
                    prenom: user.prenom,
                    photoUrl: user.photoUrl ?? null,
                },
                accessToken,
                refreshToken,
                sessionId
            };
        } catch (error: any) {
            console.error(`❌ [Login] Erreur pour ${email}:`, error.message);
            throw error;
        }
    }
}