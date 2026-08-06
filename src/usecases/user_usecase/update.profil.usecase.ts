// src/usecases/user_usecase/update.profil.usecase.ts

import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import type { HashGateway } from "../../domain/gateways/hash.gateway.js";
import { User } from "../../domain/entities/User.js";

// ============================================================
// DTOs
// ============================================================
export interface UpdateProfileInputDto {
    userId: string;
    email?: string;
    nom?: string;
    prenom?: string;
    pseudo?: string;
    telephone?: string;
    bio?: string;
    adresse?: string;
    dateNaissance?: string;
    photoUrl?: string;
    currentPassword?: string;
    newPassword?: string;
}

export interface UpdateProfileOutputDto {
    id: string;
    email: string;
    nom?: string | null;
    prenom?: string | null;
    pseudo?: string | null;
    telephone?: string | null;
    bio?: string | null;
    adresse?: string | null;
    dateNaissance?: string | null;
    photoUrl?: string | null;
    role: string;
    statut: string;
    volet: string;
    niveauGlobal: number;
    noteMoyenne?: number | null;
    createdAt: Date;
    updatedAt: Date;
}

// ============================================================
// USECASE
// ============================================================
export class UpdateProfileUseCase {
    private constructor(
        private readonly userGateway: UserGateway,
        private readonly hashGateway?: HashGateway
    ) {}

    public static create(
        userGateway: UserGateway,
        hashGateway?: HashGateway
    ): UpdateProfileUseCase {
        return new UpdateProfileUseCase(userGateway, hashGateway);
    }

    public async execute(dto: UpdateProfileInputDto): Promise<UpdateProfileOutputDto> {
        // 1. Vérifier que l'utilisateur existe
        const user = await this.userGateway.findById(dto.userId);
        if (!user) {
            throw new Error("Utilisateur non trouvé");
        }

        // 2. Vérifier le pseudo unique (si modifié)
        if (dto.pseudo && dto.pseudo !== user.pseudo) {
            const existingUser = await this.userGateway.findByEmail(dto.pseudo);
            if (existingUser) {
                throw new Error("Ce pseudo est déjà utilisé");
            }
        }

        // 2bis. Vérifier l'email (si modifié)
        if (dto.email !== undefined) {
            const newEmail = dto.email.trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
                throw new Error("Format d'email invalide");
            }
            if (newEmail !== user.email) {
                const existingEmail = await this.userGateway.findByEmail(newEmail);
                if (existingEmail) {
                    throw new Error("Cet email est déjà utilisé");
                }
            }
        }

        let updatedUser = user;

        // 3. Gérer le changement de mot de passe
        if (dto.currentPassword && dto.newPassword) {
            if (!this.hashGateway) {
                throw new Error("Service de hashage non disponible");
            }

            const isPasswordValid = await this.hashGateway.compare(
                dto.currentPassword,
                user.password
            );
            if (!isPasswordValid) {
                throw new Error("Mot de passe actuel incorrect");
            }

            const hashedPassword = await this.hashGateway.hash(dto.newPassword);
            updatedUser = user.update({ password: hashedPassword });
        }

        // 4. ✅ Mettre à jour les informations personnelles
        const updateData: {
            email?: string;
            nom?: string;
            prenom?: string;
            pseudo?: string | null;
            telephone?: string | null;
            adresse?: string | null;
            bio?: string | null;
            photoUrl?: string | null;
            dateNaissance?: Date | null;
        } = {};

        if (dto.email !== undefined) updateData.email = dto.email.trim().toLowerCase();
        if (dto.nom !== undefined) updateData.nom = dto.nom;
        if (dto.prenom !== undefined) updateData.prenom = dto.prenom;
        if (dto.pseudo !== undefined) updateData.pseudo = dto.pseudo;
        if (dto.telephone !== undefined) updateData.telephone = dto.telephone;
        if (dto.bio !== undefined) updateData.bio = dto.bio;
        if (dto.adresse !== undefined) updateData.adresse = dto.adresse;
        if (dto.photoUrl !== undefined) updateData.photoUrl = dto.photoUrl;
        if (dto.dateNaissance !== undefined) {
            updateData.dateNaissance = dto.dateNaissance ? new Date(dto.dateNaissance) : null;
        }

        if (Object.keys(updateData).length > 0) {
            updatedUser = updatedUser.update(updateData);
        }

        // 5. Sauvegarder
        const savedUser = await this.userGateway.update(updatedUser);

        // 6. ✅ Retourner les données mises à jour (avec conversion explicite)
        return {
            id: savedUser.id,
            email: savedUser.email,
            nom: savedUser.nom ?? null,
            prenom: savedUser.prenom ?? null,
            pseudo: savedUser.pseudo ?? null,
            telephone: savedUser.telephone ?? null,
            bio: savedUser.bio ?? null,
            adresse: savedUser.adresse ?? null,
            dateNaissance: savedUser.dateNaissance ? savedUser.dateNaissance.toISOString() : null,
            photoUrl: savedUser.photoUrl ?? null,
            role: savedUser.role,
            statut: savedUser.statut,
            volet: savedUser.volet,
            niveauGlobal: savedUser.niveauGlobal || 0,
            noteMoyenne: savedUser.noteMoyenne ?? null,
            createdAt: savedUser.createdAt,
            updatedAt: savedUser.updatedAt || new Date()
        };
    }
}