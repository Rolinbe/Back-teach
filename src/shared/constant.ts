// src/shared/types/index.ts

export type Role = 'ABONNE' | 'MENTOR' | 'ADMIN' | 'PEDAGOGIQUE'| 'FORMATEUR';
export type Volet = 'FREELANCE' | 'BUSINESS';
export type contentType  = 'VIDEO' | 'DOC'
'DESACTIVE';


export const ACCOUNTSTATUS = {
  EN_ATTENTE_VALIDATION: 'EN_ATTENTE_VALIDATION',
  ACTIF: 'ACTIF',
  INACTIF: 'INACTIF',
  SUSPEND: 'SUSPENDU',
  BLOQUE:  'BLOQUE',
  ACTIVE: 'ACTIVE',
  DEACTIVE:'DESACTIVE'

}

export type AccountStatus = typeof ACCOUNTSTATUS[keyof typeof ACCOUNTSTATUS]

export type SubscriptionType = 'BASIC' | 'ESSENTIEL' | 'PREMIUM';
export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'CANCELLED' | 'EXPIRED';
export type FormationStatus = 'BROUILLON' | 'EN_REVUE' | 'PUBLIE' | 'ARCHIVE' | 'EN_MAINTENANCE'| 'RECTIFIE';
export type FormationVolet = 'FREELANCE_ACADEMY' | 'BUSINESS_ACADEMY';
export type FormationNiveau = 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';
export const FORMATION_DUREE_MIN = 120; // 2 heures minimum
export const FORMATION_DUREE_MAX = 6000; // 100 heures maximum
export const MODULE_MIN_COURS = 1; // Un module doit avoir au moins 1 cours
export const FORMATION_MIN_MODULES = 3; // Une formation doit avoir au moins 3 modules


export const FORMATION_STATUS_TRANSITIONS = {

  BROUILLON: "BROUILLON",
  EN_REVUE:"EN_REVUE",
  PUBLIE:"PUBLIC",
  ARCHIVE:"ARCHIVE",
  EN_MAINTENANCE:"EN_MAINTENANCE",
  RECTIFIE:"RECTIFIE"
}



export const NOTIFICATIONTYPE = {
  REMINDER:'reminder',
  WARNING:'warning',
  CELEBRATION:'celebration',
  EXPIRATION:'expiration'

}

export type NotificationType = typeof NOTIFICATIONTYPE[keyof typeof NOTIFICATIONTYPE]


export const NOTIFICATIONPRIORITY = {

  LOW:'low',
  MEDIUM:'medium',
  HIGH:'high'
}
export type  NotificationPriority  = typeof NOTIFICATIONPRIORITY[keyof typeof NOTIFICATIONPRIORITY]

export const ENROLLMENTSTATUS = {
   ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  SUSPENDED: "SUSPENDED",
  EXPIRED: "EXPIRED"
}

export type EnrollmentStatus =  typeof ENROLLMENTSTATUS[keyof typeof ENROLLMENTSTATUS]

export const PAYMENTSTATUS = {
PENDING:"PENDING",
PAID:"PAID",
FAILED:"FAILED",
REFUNDED:"REFUNDED"
}

export type PaymentStatus = typeof PAYMENTSTATUS[keyof typeof PAYMENTSTATUS]

/**
 * Durée en MINUTES
 * (IMPORTANT: cohérent backend + frontend + quiz engine)
 */
export const ACCESSLEVEL = {
  FREE: "FREE",
  PREMIUM: "PREMIUM",
  VIP: "VIP"
}

export type AccessLevel = typeof ACCESSLEVEL[keyof typeof ACCESSLEVEL]

export const SUPPORTSTATUS = {
  BROUILLON: "BROUILLON",
  PUBLIE: "PUBLIE",
  ARCHIVE: "ARCHIVE"
}
export type SupportStatus =  typeof SUPPORTSTATUS[keyof typeof SUPPORTSTATUS]
// 2 heures minimum


// src/shared/constants/support.constant.ts

export const TYPE_SUPPORT = {
    VIDEO: "VIDEO",
    PDF: "PDF",
    AUDIO: "AUDIO",
    TEXTE: "TEXTE",
    SLIDES: "SLIDES",
    EXERCICE: "EXERCICE",
    PPT: "PPT",
    PPTX: "PPTX"
}
 
export const TYPE_COURS = {
  THEORIQUE: "THEORIQUE",
  PRATIQUE: "PRATIQUE",
  QUIZ: "QUIZ",
  PROJET: "PROJET",
} as const;

export type TypeCours = typeof TYPE_COURS[keyof typeof TYPE_COURS];

export type TypeSupport =
    typeof TYPE_SUPPORT[keyof typeof TYPE_SUPPORT];

// src/shared/constants/progression.constant.ts

export const NIVEAU_PROGRESSION = {
    NON_DEMARRE: "NON_DEMARRE",
    DEBUTANT: "DEBUTANT",
    INTERMEDIAIRE: "INTERMEDIAIRE",
    AVANCE: "AVANCE",
    COMPLETE: "COMPLETE",
} as const;

export type NiveauProgression =
    typeof NIVEAU_PROGRESSION[
        keyof typeof NIVEAU_PROGRESSION
    ];

export const SEUILS_PROGRESSION = {

    DEBUTANT: 10,

    INTERMEDIAIRE: 40,

    AVANCE: 75,

    COMPLETE: 100,
} as const;

export const SUPPORTS_OFFLINE: TypeSupport[] = [
    TYPE_SUPPORT.PDF,
    TYPE_SUPPORT.TEXTE,
    TYPE_SUPPORT.SLIDES,
];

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
  ADMIN: ['*'], // accès total
};