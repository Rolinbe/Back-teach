// src/shared/types/index.ts

export type Role = 'ABONNE' | 'MENTOR' | 'ADMIN' | 'PEDAGOGIQUE';

export type AccountStatus =
  | 'EN_ATTENTE_VALIDATION'
  | 'ACTIF'
  | 'SUSPENDU'
  | 'BLOQUE'
  | 'DESACTIVE';

export type SubscriptionType = 'GRATUIT' | 'ESSENTIEL' | 'PREMIUM';
export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'CANCELLED' | 'EXPIRED';
export type FormationStatus = 'BROUILLON' | 'EN_REVUE' | 'PUBLIE' | 'ARCHIVE' | 'EN_MAINTENANCE';
export type FormationVolet = 'FREELANCE_ACADEMY' | 'BUSINESS_ACADEMY';
export type FormationNiveau = 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T = void> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>[];
  meta?: Record<string, unknown>;
}

export interface JwtPayload {
  sub: string;       // userId
  email: string;
  role: Role;
  deviceId: string;
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// Permissions par rôle — RG-UT-007
export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  ABONNE: [
    'formation:read',
    'module:read',
    'support:read',
    'quiz:attempt',
    'progression:read',
    'progression:update',
    'message:send',
    'message:read',
    'profile:read',
    'profile:update',
    'notification:read',
    'rdv:create',
    'rdv:read',
    'subscription:read',
    'catalogue:read',
  ],
  MENTOR: [
    'formation:read',
    'formation:create',
    'formation:update',
    'module:read',
    'module:create',
    'module:update',
    'support:read',
    'support:create',
    'quiz:read',
    'quiz:create',
    'quiz:correct',
    'progression:read',
    'progression:validate',
    'message:send',
    'message:read',
    'profile:read',
    'profile:update',
    'rdv:read',
    'rdv:manage',
    'abonne:read',
    'stats:mentor',
    'announcement:create',
  ],
  PEDAGOGIQUE: [
    'formation:read',
    'formation:create',
    'formation:update',
    
  ],
  ADMIN: ['*'], // accès total
};