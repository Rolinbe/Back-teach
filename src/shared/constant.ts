// src/shared/types/index.ts

// ============================================
// RÔLES ET UTILISATEURS
// ============================================

export type Role = 'ABONNE' | 'MENTOR' | 'ADMIN' | 'PEDAGOGIQUE' | 'FORMATEUR';

export const ACCOUNTSTATUS = {
  ACTIF: 'ACTIF',
  SUSPENDU: 'SUSPENDU',   // ← UNIFIÉ: "SUSPENDU" (pas "SUSPEND")
  BLOQUE: 'BLOQUE',
  INACTIF: 'INACTIF'      // ← UNIFIÉ: "INACTIF" (pas "DESACTIVE")
} as const;

export type AccountStatus = typeof ACCOUNTSTATUS[keyof typeof ACCOUNTSTATUS];

// ============================================
// VOLET
// ============================================

export type Volet = 'FREELANCE' | 'BUSINESS';

export const VOLET = {
  FREELANCE: 'FREELANCE',
  BUSINESS: 'BUSINESS'
} as const;

// ============================================
// FORMATION
// ============================================

export type FormationStatus = 'BROUILLON' | 'EN_REVUE' | 'PUBLIE' | 'ARCHIVE' | 'EN_MAINTENANCE' | 'RECTIFIE';

export const FORMATION_STATUS_TRANSITIONS: Record<FormationStatus, FormationStatus[]> = {
  BROUILLON: ["EN_REVUE"],
  EN_REVUE: ["RECTIFIE", "PUBLIE", "BROUILLON"],
  PUBLIE: ["EN_MAINTENANCE", "ARCHIVE"],
  ARCHIVE: ["BROUILLON"],
  EN_MAINTENANCE: ["PUBLIE"],
  RECTIFIE: ["EN_REVUE", "BROUILLON"]
};

export type FormationVolet = 'FREELANCE_ACADEMY' | 'BUSINESS_ACADEMY';
export type FormationNiveau = 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';

export const FORMATION_DUREE_MIN = 120;
export const FORMATION_DUREE_MAX = 6000;
export const MODULE_MIN_COURS = 1;
export const FORMATION_MIN_MODULES = 3;

// ============================================
// TYPE DE CONTENU
// ============================================

export type ContentType = 'VIDEO' | 'DOC' | 'PDF' | 'AUDIO' | 'TEXTE' | 'SLIDES' | 'EXERCICE';

// ============================================
// NOTIFICATIONS
// ============================================

export const NOTIFICATIONTYPE = {
  REMINDER: 'reminder',
  WARNING: 'warning',
  CELEBRATION: 'celebration',
  EXPIRATION: 'expiration'
} as const;

export type NotificationType = typeof NOTIFICATIONTYPE[keyof typeof NOTIFICATIONTYPE];

export const NOTIFICATIONPRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high'
} as const;

export type NotificationPriority = typeof NOTIFICATIONPRIORITY[keyof typeof NOTIFICATIONPRIORITY];

// ============================================
// ENROLLMENT
// ============================================

export const ENROLLMENTSTATUS = {
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  SUSPENDED: "SUSPENDED",
  EXPIRED: "EXPIRED"
} as const;

export type EnrollmentStatus = typeof ENROLLMENTSTATUS[keyof typeof ENROLLMENTSTATUS];

export const PAYMENTSTATUS = {
  PENDING: "PENDING",
  PAID: "PAID",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED"
} as const;

export type PaymentStatus = typeof PAYMENTSTATUS[keyof typeof PAYMENTSTATUS];

// ============================================
// ACCÈS ET SUPPORTS
// ============================================

export const ACCESSLEVEL = {
  FREE: "FREE",
  PREMIUM: "PREMIUM",
  VIP: "VIP"
} as const;

export type AccessLevel = typeof ACCESSLEVEL[keyof typeof ACCESSLEVEL];

export const SUPPORTSTATUS = {
  BROUILLON: "BROUILLON",
  PUBLIE: "PUBLIE",
  ARCHIVE: "ARCHIVE"
} as const;

export type SupportStatus = typeof SUPPORTSTATUS[keyof typeof SUPPORTSTATUS];

// ============================================
// TYPE DE SUPPORT
// ============================================

export const TYPE_SUPPORT = {
  VIDEO: "VIDEO",
  PDF: "PDF",
  AUDIO: "AUDIO",
  TEXTE: "TEXTE",
  SLIDES: "SLIDES",
  EXERCICE: "EXERCICE",
  PPT: "PPT",
  PPTX: "PPTX"
} as const;

export type TypeSupport = typeof TYPE_SUPPORT[keyof typeof TYPE_SUPPORT];

// ============================================
// TYPE DE COURS
// ============================================

export const TYPE_COURS = {
  THEORIQUE: "THEORIQUE",
  PRATIQUE: "PRATIQUE",
  QUIZ: "QUIZ",
  PROJET: "PROJET"
} as const;

export type TypeCours = typeof TYPE_COURS[keyof typeof TYPE_COURS];

// ============================================
// PROGRESSION
// ============================================

export const NIVEAU_PROGRESSION = {
  NON_DEMARRE: "NON_DEMARRE",
  DEBUTANT: "DEBUTANT",
  INTERMEDIAIRE: "INTERMEDIAIRE",
  AVANCE: "AVANCE",
  COMPLETE: "COMPLETE"
} as const;

export type NiveauProgression = typeof NIVEAU_PROGRESSION[keyof typeof NIVEAU_PROGRESSION];

export const SEUILS_PROGRESSION = {
  DEBUTANT: 10,
  INTERMEDIAIRE: 40,
  AVANCE: 75,
  COMPLETE: 100
} as const;

// ============================================
// ABONNEMENT
// ============================================

export type SubscriptionType = 'BASIC' | 'ESSENTIEL' | 'PREMIUM';
export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'CANCELLED' | 'EXPIRED';

// ============================================
// PAGINATION ET API
// ============================================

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

// ============================================
// JWT ET PERMISSIONS
// ============================================

export interface JwtPayload {
  sub: string;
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

// ============================================
// GAMIFICATION - XP ET NIVEAUX
// ============================================

export const XP_REWARDS = {
  COURS_VU: 10,
  QUIZ_REUSSI: 25,
  QUIZ_TENTATIVE: 5,
  FORMATION_TERMINEE: 100,
  CONSIGNE_RENDUE: 15,
  FEEDBACK_RECU: 5,
} as const;

export const SEUILS_NIVEAUX_XP = [0, 100, 250, 500, 900, 1400, 2000, 2800, 3800, 5000] as const;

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
  FORMATEUR: [
    'formation:read',
    'formation:create',
    'formation:update',
    'content:read',
    'content:create',
    'content:update',
    'exercice:read',
    'exercice:create',
    'exercice:update',
    'evaluation:read',
    'evaluation:update',
    'profile:read',
    'profile:update'
  ],
  ADMIN: ['*'],
};