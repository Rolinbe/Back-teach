// src/domain/gateways/user_gateway.ts

import { User } from "../entities/User.js";
import { Role, AccountStatus, Volet } from "../../shared/constant.js";

export interface UserQueryFilters {
  page?: number;
  limit?: number;
  search?: string | undefined;
  role?: Role | undefined;
  statut?: AccountStatus | undefined;
  volet?: Volet | undefined;
  sortBy?: "createdAt" | "nom" | "email" | "role" | "derniereConnexion" | "updatedAt" | undefined;
  sortOrder?: "asc" | "desc" | undefined;
}

export interface PaginatedUsersResult {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserGateway {
  save(user: User): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  findByEmailVerificationToken(token: string): Promise<User | null>;
  findByPasswordResetToken(token: string): Promise<User | null>;
  update(user: User): Promise<User>;
  emailExist(email: string): Promise<boolean>;
  findAll(page: number, limit: number, filters?: UserQueryFilters): Promise<PaginatedUsersResult>;
  list(): Promise<User[]>;
  delete(userId: string): Promise<void>;
}