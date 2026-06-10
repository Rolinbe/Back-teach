// src/usecases/user_usecase/get.user.detail.usecase.ts


import type { UserGateway } from "../../../domain/gateways/user_gateway.js";
import type { UserDetailDTO } from "../../../domain/dtos/user.dtos.js";


export class GetUserDetailUseCase {
  private constructor(private readonly userGateway: UserGateway) {}

  public static create(userGateway: UserGateway): GetUserDetailUseCase {
    return new GetUserDetailUseCase(userGateway);
  }

  public async execute(adminId: string, userId: string): Promise<UserDetailDTO> {
    // Vérifier que l'admin existe et a les droits
    const admin = await this.userGateway.findById(adminId);
    if (!admin || (admin.role !== "ADMIN" && admin.role !== "PEDAGOGIQUE")) {
      throw new Error("Accès non autorisé");
    }

    // Récupérer l'utilisateur
    const user = await this.userGateway.findById(userId);
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    return {
      id: user.id,
      email: user.email,
      nom: user.nom,
      prenom: user.prenom,
      pseudo: user.pseudo ??null,
      telephone: user.telephone ?? null,
      role: user.role,
      volet: user.volet,
      statut: user.statut,
      emailVerifie: user.emailVerifie,
      photoUrl: user.photoUrl ?? null,
      niveauGlobal: user.niveauGlobal,
      noteMoyenne: user.noteMoyenne ??null,
      derniereConnexion: user.derniereConnexion ?? null,
      createdAt: user.createdAt ?? null,
      adresse: user.adresse ?? null,
      cin: user.cin ??null, 
      bio: user.bio ??null,
      dateNaissance: user.dateNaissance ??null,
      loginAttempts: user.loginAttempts,
      lockUntil: user.lockUntil ??null,
      emailVerifToken: user.emailVerifToken ??null,
      emailVerifExpires: user.emailVerifExpires ??null,
      updatedAt: user.updatedAt
    };
  }
}