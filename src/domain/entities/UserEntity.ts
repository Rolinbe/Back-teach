export enum UserRole {
  USER = "Apprenant",
  ADMIN = "Admin",
}

export interface UserProps {
  id: string;
  email: string;
  password: string;
  firstname?: string;
  lastname?: string;
  isVerified: boolean;
  isActive: boolean;
  role: UserRole;
  failedAttempts: number;
  lockedUntil: Date | null;
  lastLogin: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class User {
  private readonly props: UserProps;

  constructor(props: UserProps) {
    this.props = props;
  }

  // =====================
  // GETTERS
  // =====================

  get id(): string {
    return this.props.id;
  }

  get email(): string {
    return this.props.email;
  }

  get password(): string {
    return this.props.password;
  }

  get firstname(): string | undefined {
    return this.props.firstname;
  }

  get lastname(): string | undefined {
    return this.props.lastname;
  }

  get isVerified(): boolean {
    return this.props.isVerified;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get role(): UserRole {
    return this.props.role;
  }

  get failedAttempts(): number {
    return this.props.failedAttempts;
  }

  get lockedUntil(): Date | null {
    return this.props.lockedUntil;
  }

  get lastLogin(): Date | null {
    return this.props.lastLogin;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  // =====================
  // COMPUTED
  // =====================

  get fullName(): string | undefined {
    const parts = [this.props.firstname, this.props.lastname].filter(Boolean);
    return parts.length > 0
      ? parts.join(" ")
      : this.props.email.split("@")[0];
  }

  isLocked(): boolean {
    if (!this.props.lockedUntil) return false;
    return this.props.lockedUntil > new Date();
  }

  canLogin(): boolean {
    return this.props.isVerified && this.props.isActive && !this.isLocked();
  }

  // =====================
  // DOMAIN METHOD
  // =====================

  recordFailedLogin(
    maxAttempts: number,
    lockDurationMinutes: number
  ): User | undefined {
    const newAttempts = this.props.failedAttempts + 1;

    const shouldLock = newAttempts >= maxAttempts;

    return new User({
      ...this.props,
      failedAttempts: newAttempts,
      lockedUntil: shouldLock
        ? new Date(Date.now() + lockDurationMinutes * 60 * 1000)
        : this.props.lockedUntil,
    });
  }

  recordSuccessLogin(): User{
    return new User({
        ...this.props,
        failedAttempts: 0,
        lockedUntil: null,
        lastLogin: new Date()

    })
  }

  verify(): User{
    return new User({
        ...this.props,
        isVerified: true
    })
  }

desactive():User{
    return new User({
        ...this.props,
        isActive: false
    })
}
toPublicJSON(){
    return{
        id: this.props.id,
        email: this.props.email,
        firstname: this.props.firstname,
        lastname: this.props.lastname,
        isVerified: this.props.isVerified,
        isActive: this.props.isActive,
        fullName: this.fullName,
        role: this.props.role,
        lastLogin: this.props.lastLogin,
        createAt: this.props.createdAt

    }
}

static create(params: {
  id: string;
  firstname?: string;
  lastname?: string;
  email: string;
  password: string;
}): User {
  return new User({
    ...params,

    isVerified: false,
    isActive: true,
    role: UserRole.USER,
    failedAttempts: 0,

    lockedUntil: null,
    lastLogin: null,

    createdAt: new Date(),
    updatedAt: new Date(),
  });
}
}