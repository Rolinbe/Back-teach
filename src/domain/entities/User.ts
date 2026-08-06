// src/domain/entities/User.ts
// Entité domaine — Règles métier RG-UT-001 à 011, RG-AB-001 à 004

import { type Role,type AccountStatus, Volet} from "../../shared/constant.js";
import crypto from 'crypto'



export interface UserProps {
  id: string;

  email: string;
  nom: string;
  prenom: string;

  pseudo?: string | null;
  telephone?: string | null;

  adresse?: string | null;
  cin?: string | null;

  role: Role;
  statut: AccountStatus;
  volet: Volet;

  password: string;

  emailVerifie: boolean;

  emailVerifToken?: string | null;
  emailVerifExpires?: Date | null;

  resetPassToken?: string | null;
  resetPassExpires?: Date | null;

  bio?: string | null;
  photoUrl?: string | null;

  dateNaissance?: Date | null;

  niveauGlobal: number;
  noteMoyenne?: number | null;

  derniereConnexion?: Date | null;
  derniereActivite?: Date | null;

  loginAttempts: number;
  lockUntil?: Date | null;

  createdAt: Date;
  updatedAt: Date;
}

export class User {
  private readonly props: UserProps;

  constructor(props: UserProps) {
    this.props = props;
  }

 
public static create(props: {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  adresse: string;
  volet: Volet;
  cin?: string | null;
  pseudo?: string | null;
  telephone?: string | null;
  dateNaissance?: Date | null;
}): User {

  if (!this.isEmailValid(props.email)) {
    throw new Error("Invalid email");
  }

  if (!this.isPasswordStrong(props.password)) {
    throw new Error("Weak password");
  }

  if (props.cin !== undefined && props.cin !== null && !this.isCinValid(props.cin)) {
    throw new Error("Invalid CIN");
  }

  if (props.dateNaissance && !this.isOldEnough(props.dateNaissance)) {
    throw new Error("Must be at least 18 years old");
  }


  return new User({
    id: crypto.randomUUID(),

    nom: props.nom,
    prenom: props.prenom,
    email: props.email,
    password: props.password,

    volet: props.volet,

    adresse: props.adresse,
    cin: props.cin ?? null,

    pseudo: props.pseudo ?? null,
    telephone: props.telephone ?? null,
    dateNaissance: props.dateNaissance ?? null,

    role: 'ABONNE',
    statut: 'ACTIF',

    emailVerifie: false,
    niveauGlobal: 0,
    loginAttempts: 0,

    createdAt: new Date(),
    updatedAt: new Date(),
  });
}
  public update(props: Partial<{
    email: string;
    nom: string;
    prenom: string;
    pseudo: string | null;
    telephone: string | null;
    adresse: string | null;
    cin: string | null;
    bio: string | null;
    photoUrl: string | null;
    dateNaissance: Date | null;
    role: Role;
    volet: Volet;
    statut: AccountStatus;
    loginAttempts: number;
    lockUntil: Date | null;
    password: string;
  }>): User {
    return User.reconstitute({
      ...this.props,
      ...(props.email !== undefined && { email: props.email.toLowerCase() }),
      ...(props.nom !== undefined && { nom: props.nom }),
      ...(props.prenom !== undefined && { prenom: props.prenom }),
      ...(props.pseudo !== undefined && { pseudo: props.pseudo }),
      ...(props.telephone !== undefined && { telephone: props.telephone }),
      ...(props.adresse !== undefined && { adresse: props.adresse }),
      ...(props.cin !== undefined && { cin: props.cin }),
      ...(props.bio !== undefined && { bio: props.bio }),
      ...(props.photoUrl !== undefined && { photoUrl: props.photoUrl }),
      ...(props.dateNaissance !== undefined && { dateNaissance: props.dateNaissance }),
      ...(props.role !== undefined && { role: props.role }),
      ...(props.volet !== undefined && { volet: props.volet }),
      ...(props.statut !== undefined && { statut: props.statut }),
      ...(props.loginAttempts !== undefined && { loginAttempts: props.loginAttempts }),
      ...(props.lockUntil !== undefined && { lockUntil: props.lockUntil }),
      ...(props.password !== undefined && { password: props.password }),
      updatedAt: new Date()
    });
  }
public static reconstitute(props: UserProps): User {
    return new User(props);
  }

  // ── Getters ────────────────────────────────────────────────────────────────
  get id()                { return this.props.id; }
  get email()             { return this.props.email; }
  get nom()               { return this.props.nom; }
  get prenom()            {return this.props.prenom;}
  get volet()             {return this.props.volet}
  get pseudo()            { return this.props.pseudo; }
  get telephone()         { return this.props.telephone; }
  get password()          {return this.props.password}
  get cin()               {return this.props.cin}
  get adresse()           {return this.props.adresse;}
  get role()              { return this.props.role; }
  get statut()            { return this.props.statut; }
  get emailVerifie()      { return this.props.emailVerifie; }
  get emailVerifToken()   { return this.props.emailVerifToken; }
  get emailVerifExpires() { return this.props.emailVerifExpires; }
  get resetPassToken()    { return this.props.resetPassToken; }
  get resetPassExpires()  { return this.props.resetPassExpires; }
  get bio()               { return this.props.bio; }
  get photoUrl()          { return this.props.photoUrl; }
  get dateNaissance()     { return this.props.dateNaissance; }
  get niveauGlobal()      { return this.props.niveauGlobal; }
  get noteMoyenne()       { return this.props.noteMoyenne; }
  get derniereConnexion() { return this.props.derniereConnexion; }
  get derniereActivite()  { return this.props.derniereActivite; }
  get loginAttempts()     { return this.props.loginAttempts; }
  get lockUntil()         { return this.props.lockUntil; }
  get createdAt()         { return this.props.createdAt; }
  get updatedAt()         { return this.props.updatedAt; }

  // ── Règles Métier ──────────────────────────────────────────────────────────

  /** RG-UT-004 : compte verrouillé après 5 tentatives */
  isLocked(): boolean {
    if (!this.props.lockUntil) return false;
    return new Date() < this.props.lockUntil;
  }

  /** RG-UT-009 : compte actif */
  isActive(): boolean {
    return this.props.statut === 'ACTIF';
  }
  isFreelance(): boolean{
    return this.props.volet === 'FREELANCE'
  }

  isBusiness(): boolean{
    return this.props.volet === 'BUSINESS'
  }

  /** RG-AB-001 : âge minimum 16 ans */
    static isOldEnough(date: Date): boolean {
    const today = new Date();

    let age = today.getFullYear() - date.getFullYear();
    const m = today.getMonth() - date.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < date.getDate())) {
      age--;
    }

    return age >= 18;
  }




  private static isEmailValid(email: string): boolean {
   return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
 private static isCinValid(cin: string): boolean {
   return cin.length >= 8;
}
private static isPasswordStrong(password: string) {
   return password.length >= 8;
}
  
  /** RG-AB-003 : bio max 500 caractères */
  static isBioValid(bio: string): boolean {
    return bio.length <= 500;
  }

  /** RG-UT-010 : inactif depuis 6 mois */
  isInactiveSince6Months(): boolean {
    if (!this.props.derniereActivite) return false;
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    return this.props.derniereActivite < sixMonthsAgo;
  }
  

  /** RG-UT-002 : token email encore valide */
  isEmailTokenValid(): boolean {
    if (!this.props.emailVerifExpires) return false;
    return new Date() < this.props.emailVerifExpires;
  }

  /** RG-UT-008 : peut postuler mentor (3 formations validées score > 85%) */
  canApplyForMentor(validatedFormationsCount: number): boolean {
    return this.props.role === 'ABONNE' && validatedFormationsCount >= 3;
  }

  /** Sérialisation sécurisée (sans mot de passe ni tokens sensibles) */
  toPublic() {
    return {
      id: this.props.id,
      email: this.props.email,
      nom: this.props.nom,
      prenom: this.props.prenom,
      pseudo: this.props.pseudo,
      telephone: this.props.telephone,
      role: this.props.role,
      volet: this.props.volet,
      cin: this.props.cin,
      statut: this.props.statut,
      emailVerifie: this.props.emailVerifie,
      bio: this.props.bio,
      photoUrl: this.props.photoUrl,
      dateNaissance: this.props.dateNaissance,
      niveauGlobal: this.props.niveauGlobal,
      noteMoyenne: this.props.noteMoyenne,
      derniereConnexion: this.props.derniereConnexion,
      createdAt: this.props.createdAt,
    };
  }

  toOtherPublic(){
    return {
      id: this.props.id,
      email: this.props.email,
      nom: this.props.nom,
      prenom: this.props.prenom,
      pseudo: this.props.pseudo,
      telephone: this.props.telephone,
      cin: this.props.cin,
      role: this.props.role,
      statut: this.props.statut,
      emailVerifie: this.props.emailVerifie,
      photoUrl: this.props.photoUrl,
      derniereConnexion: this.props.derniereConnexion,
      createdAt: this.props.createdAt

    }
  }
}