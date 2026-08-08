// src/usecases/user_usecase/create.user.usecase.ts


import type { UserGateway } from "../../../domain/gateways/user_gateway";
import { User } from "../../../domain/entities/User";
import { Role, AccountStatus, Volet } from "../../../shared/constant";
import { HashGateway } from "../../../domain/gateways/hash.gateway";
import { CreateUsersInputDTO, CreateUsersOutputDTO } from "../../../domain/dtos/user.dtos";



export class CreateUserUseCase {
  private constructor(
    private readonly userGateway: UserGateway,
    private readonly hashgateway: HashGateway
  ) {}

  public static create(
    userGateway: UserGateway,
    hashgateway: HashGateway
  ): CreateUserUseCase {
    return new CreateUserUseCase(userGateway, hashgateway);
  }




  public async execute(adminId: string, dto: CreateUsersInputDTO): Promise<CreateUsersOutputDTO> {
    // RG-ADM-001 : Vérifier que l'admin existe et a les droits
    const admin = await this.userGateway.findById(adminId);
    if (!admin || admin.role !== "ADMIN") {
      throw new Error("Seul un administrateur peut créer des utilisateurs");
    }
    // RG-UT-001 : Validation de l'email
    if (!dto.email || !this.isEmailValid(dto.email)) {
      throw new Error("Email invalide");
    }


    // RG-UT-002 : Vérifier que l'email n'existe pas déjà
    const emailExists = await this.userGateway.emailExist(dto.email);
    if (emailExists) {
      throw new Error("Un utilisateur avec cet email existe déjà");
    }

    // RG-UT-003 : Validation du mot de passe
    if (!dto.password || dto.password.length < 8) {
      throw new Error("Le mot de passe doit contenir au moins 8 caractères");
    }

    // RG-UT-004 : Validation du nom
    if (!dto.nom || dto.nom.trim().length < 2) {
      throw new Error("Le nom doit contenir au moins 2 caractères");
    }

    // RG-UT-005 : Validation du prénom
    if (!dto.prenom || dto.prenom.trim().length < 2) {
      throw new Error("Le prénom doit contenir au moins 2 caractères");
    }

    // RG-UT-006 : Validation du CIN (optionnel)
    if (dto.cin && dto.cin.length < 8) {
      throw new Error("Le CIN doit contenir au moins 8 caractères");
    }

    // RG-UT-007 : Validation de l'âge
    if (dto.dateNaissance && !this.isOldEnough(dto.dateNaissance)) {
      throw new Error("L'utilisateur doit avoir au moins 18 ans");
    }

    // RG-UT-008 : Validation du rôle
    const validRoles = ["ADMIN", "PEDAGOGIQUE", "FORMATEUR", "MENTOR", "ABONNE"];
    const role = dto.role || "ABONNE";
    if (!validRoles.includes(role)) {
      throw new Error(`Rôle invalide. Valeurs acceptées: ${validRoles.join(", ")}`);
    }

    // RG-UT-009 : Validation du volet
    const validVolets = ["BUSINESS", "FREELANCE"];
    const volet = dto.volet || "FREELANCE";
    if (!validVolets.includes(volet)) {
      throw new Error(`Volet invalide. Valeurs acceptées: ${validVolets.join(", ")}`);
    }

    // RG-UT-010 : Validation de la bio (si fournie)
    if (dto.bio && dto.bio.length > 500) {
      throw new Error("La bio ne peut pas dépasser 500 caractères");
    }

    // Hachage du mot de passe
  const hashedPassword =
      await this.hashgateway.hash(dto.password);

    // Création de l'utilisateur via l'entité
    const user = User.create({
      nom: dto.nom.trim(),
      prenom: dto.prenom.trim(),
      email: dto.email.toLowerCase().trim(),
      password: hashedPassword,
      adresse: dto.adresse || "",
      volet: volet as Volet,
      cin: dto.cin || null,
      pseudo: dto.pseudo || null,
      telephone: dto.telephone || null,
      dateNaissance: dto.dateNaissance || null
    });

    // Mise à jour des champs optionnels supplémentaires
    let finalUser = user;
    
    if (role !== "ABONNE") {
      finalUser = finalUser.update({ role: role as Role });
    }
    
    if (dto.bio) {
      finalUser = finalUser.update({ bio: dto.bio });
    }
    
    if (dto.photoUrl) {
      finalUser = finalUser.update({ photoUrl: dto.photoUrl });
    }

    // Sauvegarde en base
    const savedUser = await this.userGateway.save(finalUser);

    // Retour des données publiques
    return {
      id: savedUser.id,
      email: savedUser.email,
      nom: savedUser.nom,
      prenom: savedUser.prenom,
      pseudo: savedUser.pseudo ?? null,
      telephone: savedUser.telephone ??null,
      role: savedUser.role,
      volet: savedUser.volet,
      statut: savedUser.statut,
      emailVerifie: savedUser.emailVerifie,
      photoUrl: savedUser.photoUrl ?? null,
      niveauGlobal: savedUser.niveauGlobal,
      createdAt: savedUser.createdAt
    };
  }

  // ─────────────────────────────────────────
  // MÉTHODES DE VALIDATION
  // ─────────────────────────────────────────

  private isEmailValid(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isOldEnough(dateNaissance: Date): boolean {
    const today = new Date();
    let age = today.getFullYear() - dateNaissance.getFullYear();
    const monthDiff = today.getMonth() - dateNaissance.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateNaissance.getDate())) {
      age--;
    }
    
    return age >= 18;
  }
}