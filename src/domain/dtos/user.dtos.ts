// src/domain/dtos/user.dtos.ts

import { Role, AccountStatus, Volet } from "../../shared/constant.js";

// ============================================
// LISTE DES UTILISATEURS
// ============================================
export interface ListUsersQueryDTO {
  page?: number;
  limit?: number;
  search?: string;
  role?: Role;
  statut?: AccountStatus;
  volet?: Volet;
  sortBy?: "createdAt" | "nom" | "email" | "role" | "derniereConnexion";
  sortOrder?: "asc" | "desc";
}

export interface ListUsersResponseDTO {
  users: UserPublicDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ============================================
// DETAILS UTILISATEUR
// ============================================
export interface UserPublicDTO {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  pseudo: string | null;
  telephone: string | null;
  role: Role;
  volet: Volet;
  statut: AccountStatus;
  emailVerifie: boolean;
  photoUrl: string | null;
  niveauGlobal: number;
  noteMoyenne: number | null;
  derniereConnexion: Date | null;
  createdAt: Date;
}

export interface UserDetailDTO extends UserPublicDTO {
  adresse: string | null;
  cin: string | null;
  bio: string | null;
  dateNaissance: Date | null;
  loginAttempts: number;
  lockUntil: Date | null;
  emailVerifToken: string | null;
  emailVerifExpires: Date | null;
  updatedAt: Date;
}

// ============================================
// ACTIONS ADMIN
// ============================================
export interface UpdateUserRoleDTO {
  userId: string;
  role: Role;
  adminId: string;
  raison?: string;
}

export interface UpdateUserStatusDTO {
  userId: string;
  statut: AccountStatus;
  adminId: string;
  raison?: string;
}

export interface SuspendUserDTO {
  userId: string;
  adminId: string;
  raison: string;
  durationDays?: number;
}

export interface ActivateUserDTO {
  userId: string;
  adminId: string;
}

export interface ResetUserPasswordDTO {
  userId: string;
  adminId: string;
}

export interface UnlockUserDTO {
  userId: string;
  adminId: string;
}


export interface ActivateUserDTO {
  userId: string;
  adminId: string;
}

export interface UpdateUserRoleDTO {
  userId: string;
  role: Role;
  adminId: string;
  raison?: string;
}

export interface DeleteUserDTO {
  userId: string;
  adminId: string;
  raison?: string;
}
export interface CreateUsersInputDTO {
  email: string;
  nom: string;
  prenom: string;
  password: string;
  role?: Role | undefined;
  volet?: Volet | undefined;
  telephone?: string | null | undefined;
  adresse?: string | null | undefined;
  cin?: string | null | undefined;
  pseudo?: string | null | undefined;
  dateNaissance?: Date | null | undefined;
  bio?: string | null | undefined;
  photoUrl?: string | null | undefined;
}

export interface CreateUsersOutputDTO {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  pseudo: string | null;
  telephone: string | null;
  role: Role;
  volet: Volet;
  statut: AccountStatus;
  emailVerifie: boolean;
  photoUrl: string | null;
  niveauGlobal: number;
  createdAt: Date;
}
// ============================================
// STATISTIQUES
// ============================================
export interface UserStatisticsDTO {
  total: number;
  byRole: Record<Role, number>;
  byStatus: Record<AccountStatus, number>;
  byVolet: Record<Volet, number>;
  activeLastMonth: number;
  newThisMonth: number;
  emailVerified: number;
}