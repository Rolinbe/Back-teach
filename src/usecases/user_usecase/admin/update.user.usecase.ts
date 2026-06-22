// src/usecases/user_usecase/admin/update.user.usecase.ts


import { User } from "../../../domain/entities/User.js";
import type { Role, AccountStatus, Volet }  from "../../../shared/constant.js";

import { UserGateway } from "../../../domain/gateways/user_gateway.js";
import { HashGateway } from "../../../domain/gateways/hash.gateway.js";
// ============================================================
// DTOs
// ============================================================
export interface UpdateUserInputDto {
    userId: string;
    adminId: string;
    nom?: string;
    prenom?: string;
    pseudo?: string | null;        // ✅ Accepte null
    telephone?: string | null;     // ✅ Accepte null
    bio?: string | null;           // ✅ Accepte null
    adresse?: string | null;       // ✅ Accepte null
    dateNaissance?: string | null; // ✅ Accepte null
    photoUrl?: string | null;      // ✅ Accepte null
    role?: string;
    statut?: string;
    volet?: string;
    niveauGlobal?: number;
    newPassword?: string;
}

export interface UpdateUserOutputDto {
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
    updatedAt: Date;
}

// ============================================================
// USECASE
// ============================================================
export class UpdateUserUseCase {
    private constructor(
        private readonly userGateway: UserGateway,
        private readonly hashGateway?: HashGateway
    ) {}

    public static create(
        userGateway: UserGateway,
        hashGateway?: HashGateway
    ): UpdateUserUseCase {
        return new UpdateUserUseCase(userGateway, hashGateway);
    }

    public async execute(dto: UpdateUserInputDto): Promise<UpdateUserOutputDto> {
        // 1. Vérifier que l'admin existe
        const admin = await this.userGateway.findById(dto.adminId);
        if (!admin) {
            throw new Error("Admin non trouvé");
        }

        // 2. Vérifier que l'admin a le droit de modifier
        if (admin.role !== "ADMIN") {
            throw new Error("Accès refusé");
        }

        // 3. Vérifier que l'utilisateur cible existe
        const targetUser = await this.userGateway.findById(dto.userId);
        if (!targetUser) {
            throw new Error("Utilisateur non trouvé");
        }

        // 4. Empêcher la modification d'un autre admin
        if (targetUser.role === "ADMIN") {
            throw new Error("Vous ne pouvez pas modifier un administrateur");
        }

        // 5. Vérifier le pseudo unique (si modifié)
        if (dto.pseudo && dto.pseudo !== targetUser.pseudo) {
            const existingUser = await this.userGateway.findByEmail(dto.pseudo);
            if (existingUser) {
                throw new Error("Ce pseudo est déjà utilisé");
            }
        }

        let updatedUser = targetUser;

        // 6. Gérer le changement de mot de passe
        if (dto.newPassword) {
            if (!this.hashGateway) {
                throw new Error("Service de hashage non disponible");
            }

            const hashedPassword = await this.hashGateway.hash(dto.newPassword);
            updatedUser = updatedUser.update({ password: hashedPassword });
        }

        // 7. ✅ Mettre à jour les informations
        const updateData: {
            nom?: string;
            prenom?: string;
            pseudo?: string | null;
            telephone?: string | null;
            adresse?: string | null;
            bio?: string | null;
            photoUrl?: string | null;
            dateNaissance?: Date | null;
            role?: Role;
            statut?: AccountStatus;
            volet?: Volet;
            niveauGlobal?: number;
        } = {};

        if (dto.nom !== undefined) updateData.nom = dto.nom;
        if (dto.prenom !== undefined) updateData.prenom = dto.prenom;
        if (dto.pseudo !== undefined) updateData.pseudo = dto.pseudo;
        if (dto.telephone !== undefined) updateData.telephone = dto.telephone;
        if (dto.bio !== undefined) updateData.bio = dto.bio;
        if (dto.adresse !== undefined) updateData.adresse = dto.adresse;
        if (dto.photoUrl !== undefined) updateData.photoUrl = dto.photoUrl;
        if (dto.role !== undefined) updateData.role = dto.role as Role;
        if (dto.statut !== undefined) updateData.statut = dto.statut as AccountStatus;
        if (dto.volet !== undefined) updateData.volet = dto.volet as Volet;
        if (dto.niveauGlobal !== undefined) updateData.niveauGlobal = dto.niveauGlobal;
        
        if (dto.dateNaissance !== undefined) {
            updateData.dateNaissance = dto.dateNaissance ? new Date(dto.dateNaissance) : null;
        }

        if (Object.keys(updateData).length > 0) {
            updatedUser = updatedUser.update(updateData);
        }

        // 8. Sauvegarder
        const savedUser = await this.userGateway.update(updatedUser);

        // 9. Retourner les données mises à jour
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
            updatedAt: savedUser.updatedAt || new Date()
        };
    }
}