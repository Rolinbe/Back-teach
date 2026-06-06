// src/domain/entities/Enrollment.ts

import crypto from "crypto";
import { Notification } from "./Notification";

// ============================================
// TYPES ET ÉNUMÉRATIONS
// ============================================

export type EnrollmentStatus = "ACTIVE" | "COMPLETED" | "CANCELLED" | "EXPIRED" | "SUSPENDED";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";


export interface EnrollmentProps {
  id: string;
  userId: string;
  formationId: string;
  
  // Dates
  enrolledAt: Date;
  expiresAt: Date | null;
  lastAccessedAt: Date;
  completedAt: Date | null;
  
  // Statut
  status: EnrollmentStatus;
  
  // Suspension
  suspendedAt: Date | null;
  suspendedReason: string | null;
  
  // Annulation
  cancelledAt: Date | null;
  cancelledReason: string | null;
  
  // Progression
  progressPercent: number;
  
  // Certification
  certificateIssued: boolean;
  certificateUrl: string | null;
  
  // Paiement
  paymentStatus: PaymentStatus;
  paymentMethod: string | null;
  amountPaid: number | null;
  currency: string;
  transactionId: string | null;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}




// ============================================
// ENTITÉ PRINCIPALE
// ============================================

export class Enrollment {
  private constructor(private readonly props: EnrollmentProps) {}

  // ============================================
  // CRÉATION ET RECONSTITUTION
  // ============================================

  /**
   * RG-ENR-001 : Crée une nouvelle inscription
   * @param userId - ID de l'utilisateur
   * @param formationId - ID de la formation
   * @param amount - Montant payé (optionnel)
   * @param paymentMethod - Méthode de paiement
   * @param expiresInDays - Durée de validité en jours (optionnel)
   */
  public static create(input: {
    userId: string;
    formationId: string;
    amount?: number | undefined;
    paymentMethod?: string | undefined;
    expiresInDays?: number | undefined;
  }): Enrollment {
    // RG-ENR-002 : Validation userId
    if (!input.userId || input.userId.trim().length === 0) {
      throw new Error("L'ID de l'utilisateur est requis");
    }

    // RG-ENR-003 : Validation formationId
    if (!input.formationId || input.formationId.trim().length === 0) {
      throw new Error("L'ID de la formation est requis");
    }

    // RG-ENR-004 : Montant non négatif
    if (input.amount !== undefined && input.amount < 0) {
      throw new Error("Le montant payé ne peut pas être négatif");
    }

    // RG-ENR-005 : Durée d'expiration valide
    if (input.expiresInDays !== undefined && input.expiresInDays <= 0) {
      throw new Error("La durée d'expiration doit être positive");
    }

    // Calcul de la date d'expiration
    let expiresAt: Date | null = null;
    if (input.expiresInDays) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + input.expiresInDays);
    }

    // Détermination des statuts initiaux
    const isPaid = input.amount !== undefined && input.amount > 0;
    const initialStatus: EnrollmentStatus = "ACTIVE";
    const paymentStatus: PaymentStatus = isPaid ? "PAID" : "PENDING";

    return new Enrollment({
      id: crypto.randomUUID(),
      userId: input.userId,
      formationId: input.formationId,
      enrolledAt: new Date(),
      expiresAt,
      lastAccessedAt: new Date(),
      completedAt: null,
      status: initialStatus,
      suspendedAt: null,
      suspendedReason: null,
      cancelledAt: null,
      cancelledReason: null,
      progressPercent: 0,
      certificateIssued: false,
      certificateUrl: null,
      paymentStatus,
      paymentMethod: input.paymentMethod ?? null,
      amountPaid: input.amount ?? null,
      currency: "Ar",
      transactionId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Reconstitution depuis la base de données
   */
  public static reconstitute(props: EnrollmentProps): Enrollment {
    return new Enrollment(props);
  }

  // ============================================
  // GETTERS
  // ============================================

  get id() { return this.props.id; }
  get userId() { return this.props.userId; }
  get formationId() { return this.props.formationId; }
  get enrolledAt() { return this.props.enrolledAt; }
  get expiresAt() { return this.props.expiresAt; }
  get lastAccessedAt() { return this.props.lastAccessedAt; }
  get completedAt() { return this.props.completedAt; }
  get status() { return this.props.status; }
  get suspendedAt() { return this.props.suspendedAt; }
  get suspendedReason() { return this.props.suspendedReason; }
  get cancelledAt() { return this.props.cancelledAt; }
  get cancelledReason() { return this.props.cancelledReason; }
  get progressPercent() { return this.props.progressPercent; }
  get certificateIssued() { return this.props.certificateIssued; }
  get certificateUrl() { return this.props.certificateUrl; }
  get paymentStatus() { return this.props.paymentStatus; }
  get paymentMethod() { return this.props.paymentMethod; }
  get amountPaid() { return this.props.amountPaid; }
  get currency() { return this.props.currency; }
  get transactionId() { return this.props.transactionId; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  // ============================================
  // VALIDATIONS D'ÉTAT (RG-ENR-006 à RG-ENR-014)
  // ============================================

  /** RG-ENR-006 : Vérifie si l'inscription est active */
  public isActive(): boolean {
    return this.props.status === "ACTIVE";
  }

  /** RG-ENR-007 : Vérifie si l'inscription est terminée */
  public isCompleted(): boolean {
    return this.props.status === "COMPLETED";
  }

  /** RG-ENR-008 : Vérifie si l'inscription est suspendue */
  public isSuspended(): boolean {
    return this.props.status === "SUSPENDED";
  }

  /** RG-ENR-009 : Vérifie si l'inscription est annulée */
  public isCancelled(): boolean {
    return this.props.status === "CANCELLED";
  }

  /** RG-ENR-010 : Vérifie si l'inscription est expirée */
  public isExpired(): boolean {
    if (this.props.status === "EXPIRED") return true;
    if (this.props.expiresAt && new Date() > this.props.expiresAt) {
      return true;
    }
    return false;
  }

  /** RG-ENR-011 : Vérifie si le paiement est effectué */
  public isPaid(): boolean {
    return this.props.paymentStatus === "PAID";
  }

  /** RG-ENR-012 : Vérifie si le paiement est en attente */
  public isPaymentPending(): boolean {
    return this.props.paymentStatus === "PENDING";
  }

  /** RG-ENR-013 : Vérifie si l'utilisateur peut accéder à la formation */
  public canAccess(): boolean {
    return this.isActive() && this.isPaid() && !this.isExpired();
  }

  /** RG-ENR-014 : Vérifie si l'utilisateur peut obtenir un certificat */
  public canGetCertificate(): boolean {
    return this.isCompleted() && 
           this.props.progressPercent >= 100 && 
           !this.props.certificateIssued &&
           this.isPaid();
  }

  // ============================================
  // TRANSITIONS D'ÉTAT (RG-ENR-015 à RG-ENR-024)
  // ============================================

  /**
   * RG-ENR-015 : Met à jour la progression
   */
  public updateProgress(progressPercent: number): Enrollment {
    if (progressPercent < 0 || progressPercent > 100) {
      throw new Error("La progression doit être comprise entre 0 et 100");
    }

    if (!this.isActive()) {
      throw new Error("Impossible de mettre à jour la progression d'une inscription non active");
    }

    if (progressPercent >= 100 && this.props.progressPercent < 100) {
      return this.complete();
    }

    return Enrollment.reconstitute({
      ...this.props,
      progressPercent,
      lastAccessedAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * RG-ENR-016 : Termine la formation
   */
  public complete(): Enrollment {
    if (!this.isActive()) {
      throw new Error("Seule une inscription active peut être terminée");
    }

    if (this.props.progressPercent < 100) {
      throw new Error("Impossible de terminer une formation non complétée à 100%");
    }

    return Enrollment.reconstitute({
      ...this.props,
      status: "COMPLETED",
      completedAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * RG-ENR-017 : Suspend l'inscription
   */
  public suspend(reason: string): Enrollment {
    if (!this.isActive()) {
      throw new Error("Seule une inscription active peut être suspendue");
    }

    if (!reason || reason.trim().length < 5) {
      throw new Error("La raison de la suspension doit être fournie (minimum 5 caractères)");
    }

    return Enrollment.reconstitute({
      ...this.props,
      status: "SUSPENDED",
      suspendedAt: new Date(),
      suspendedReason: reason,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-ENR-018 : Réactive une inscription suspendue
   */
  public reactivate(): Enrollment {
    if (!this.isSuspended()) {
      throw new Error("Seule une inscription suspendue peut être réactivée");
    }

    if (this.isExpired()) {
      throw new Error("Impossible de réactiver une inscription expirée");
    }

    return Enrollment.reconstitute({
      ...this.props,
      status: "ACTIVE",
      suspendedAt: null,
      suspendedReason: null,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-ENR-019 : Annule l'inscription
   */
  public cancel(reason: string): Enrollment {
    if (this.isCompleted()) {
      throw new Error("Une formation terminée ne peut pas être annulée");
    }

    if (this.isCancelled()) {
      throw new Error("L'inscription est déjà annulée");
    }

    if (!reason || reason.trim().length < 5) {
      throw new Error("La raison de l'annulation doit être fournie (minimum 5 caractères)");
    }

    return Enrollment.reconstitute({
      ...this.props,
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancelledReason: reason,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-ENR-020 : Marque l'expiration de l'inscription
   */
  public expire(): Enrollment {
    if (this.isCompleted()) {
      throw new Error("Une formation terminée ne peut pas expirer");
    }

    if (this.isExpired()) {
      return this;
    }

    return Enrollment.reconstitute({
      ...this.props,
      status: "EXPIRED",
      updatedAt: new Date(),
    });
  }

  /**
   * RG-ENR-021 : Met à jour la dernière date d'accès
   */
  public updateLastAccessed(): Enrollment {
    if (!this.isActive() && !this.isSuspended()) {
      throw new Error("Seule une inscription active ou suspendue peut avoir une activité");
    }

    return Enrollment.reconstitute({
      ...this.props,
      lastAccessedAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // ============================================
  // GESTION DES PAIEMENTS (RG-ENR-022 à RG-ENR-028)
  // ============================================

  /**
   * RG-ENR-022 : Confirme le paiement
   */
  public confirmPayment(transactionId: string, amount: number, paymentMethod: string): Enrollment {
    if (this.props.paymentStatus === "PAID") {
      throw new Error("Le paiement a déjà été confirmé");
    }

    if (!transactionId || transactionId.trim().length === 0) {
      throw new Error("L'ID de transaction est requis");
    }

    if (amount <= 0) {
      throw new Error("Le montant doit être supérieur à 0");
    }

    if (!paymentMethod || paymentMethod.trim().length === 0) {
      throw new Error("La méthode de paiement est requise");
    }

    return Enrollment.reconstitute({
      ...this.props,
      paymentStatus: "PAID",
      transactionId,
      amountPaid: amount,
      paymentMethod,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-ENR-023 : Marque le paiement comme échoué
   */
  public failPayment(reason: string): Enrollment {
    if (this.props.paymentStatus === "PAID") {
      throw new Error("Le paiement a déjà été confirmé");
    }

    return Enrollment.reconstitute({
      ...this.props,
      paymentStatus: "FAILED",
      updatedAt: new Date(),
    });
  }

  /**
   * RG-ENR-024 : Rembourse l'inscription
   */
  public refund(reason: string): Enrollment {
    if (this.props.paymentStatus !== "PAID") {
      throw new Error("Seul un paiement effectué peut être remboursé");
    }

    if (!reason || reason.trim().length < 5) {
      throw new Error("La raison du remboursement doit être fournie");
    }

    const daysSinceEnrollment = this.daysSinceEnrollment();
    if (daysSinceEnrollment > 14) {
      throw new Error("Le délai de remboursement de 14 jours est dépassé");
    }

    return Enrollment.reconstitute({
      ...this.props,
      paymentStatus: "REFUNDED",
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancelledReason: `Remboursement: ${reason}`,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-ENR-025 : Vérifie si l'inscription est remboursable
   */
  public isRefundable(): boolean {
    if (this.props.paymentStatus !== "PAID") return false;
    if (this.daysSinceEnrollment() > 14) return false;
    if (this.props.progressPercent >= 25) return false;
    if (this.isCompleted()) return false;
    return true;
  }

  /**
   * RG-ENR-026 : Calcule le montant remboursable
   */
  public getRefundableAmount(): number {
    if (!this.isRefundable() || !this.props.amountPaid) return 0;
    
    const refundPercent = 100 - (this.props.progressPercent * 0.8);
    const amount = (this.props.amountPaid * refundPercent) / 100;
    const minimumRefund = Math.max(this.props.amountPaid * 0.1, 5000);
    
    return Math.max(0, Math.floor(Math.min(amount, this.props.amountPaid - minimumRefund)));
  }

  // ============================================
  // CERTIFICATIONS (RG-ENR-029 à RG-ENR-031)
  // ============================================

  /**
   * RG-ENR-029 : Émet le certificat
   */
  public issueCertificate(certificateUrl: string): Enrollment {
    if (!this.canGetCertificate()) {
      throw new Error("Les conditions pour obtenir le certificat ne sont pas remplies");
    }

    if (!certificateUrl || certificateUrl.trim().length === 0) {
      throw new Error("L'URL du certificat est requise");
    }

    return Enrollment.reconstitute({
      ...this.props,
      certificateIssued: true,
      certificateUrl,
      updatedAt: new Date(),
    });
  }

  /**
   * RG-ENR-030 : Vérifie les prérequis du certificat
   */
  public getCertificateRequirements(): {
    met: boolean[];
    missing: string[];
    progress: { completion: boolean; payment: boolean; progress: boolean; timeSpent: boolean };
  } {
    const requirements = {
      completion: this.isCompleted(),
      payment: this.isPaid(),
      progress: this.props.progressPercent >= 100,
      timeSpent: this.daysSinceEnrollment() >= 7,
    };
    
    const missing: string[] = [];
    if (!requirements.completion) missing.push("Formation non terminée");
    if (!requirements.payment) missing.push("Paiement non confirmé");
    if (!requirements.progress) missing.push("Progression inférieure à 100%");
    if (!requirements.timeSpent) missing.push("Temps minimum non atteint (7 jours)");
    
    return { met: Object.values(requirements), missing, progress: requirements };
  }

  // ============================================
  // MÉTRIQUES TEMPORELLES (RG-ENR-032 à RG-ENR-038)
  // ============================================

  /** RG-ENR-032 : Jours depuis l'inscription */
  public daysSinceEnrollment(): number {
    const diff = new Date().getTime() - this.props.enrolledAt.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  /** RG-ENR-033 : Jours depuis la dernière activité */
  public daysSinceLastActivity(): number {
    const diff = new Date().getTime() - this.props.lastAccessedAt.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  /** RG-ENR-034 : Vérifie le risque d'abandon (>14 jours sans activité) */
  public isAtRiskOfDropout(): boolean {
    return this.isActive() && this.daysSinceLastActivity() > 14 && this.props.progressPercent < 80;
  }

  /** RG-ENR-035 : Jours restants avant expiration */
  public daysUntilExpiration(): number | null {
    if (!this.props.expiresAt) return null;
    const diff = this.props.expiresAt.getTime() - new Date().getTime();
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  }

  /** RG-ENR-036 : Vérifie si proche de l'expiration (≤7 jours) */
  public isNearExpiration(): boolean {
    const daysLeft = this.daysUntilExpiration();
    return daysLeft !== null && daysLeft <= 7 && daysLeft > 0;
  }

  /** RG-ENR-037 : Date estimée de fin */
  public getEstimatedCompletionDate(): Date | null {
    if (this.isCompleted()) return this.props.completedAt;
    if (!this.isActive()) return null;
    
    const daysSinceEnroll = this.daysSinceEnrollment();
    const currentProgress = this.props.progressPercent;
    
    if (currentProgress === 0 || daysSinceEnroll === 0) {
      const estimatedDate = new Date();
      estimatedDate.setDate(estimatedDate.getDate() + 30);
      return estimatedDate;
    }
    
    const daysPerPercent = daysSinceEnroll / currentProgress;
    const remainingDays = (100 - currentProgress) * daysPerPercent;
    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + Math.ceil(remainingDays));
    return estimatedDate;
  }

  /** RG-ENR-038 : Jours restants estimés */
  public getEstimatedRemainingDays(): number {
    const estimatedDate = this.getEstimatedCompletionDate();
    if (!estimatedDate) return 30;
    const diff = estimatedDate.getTime() - new Date().getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  // ============================================
  // ENGAGEMENT ET MOTIVATION (RG-ENR-039 à RG-ENR-046)
  // ============================================

  /** RG-ENR-039 : Score d'engagement (0-100) */
  public getEngagementScore(): number {
    let score = 0;
    score += this.props.progressPercent * 0.4;
    
    const daysSinceEnroll = this.daysSinceEnrollment();
    if (daysSinceEnroll > 0) {
      const activityRatio = Math.min(1, (this.props.lastAccessedAt.getTime() - this.props.enrolledAt.getTime()) / (daysSinceEnroll * 24 * 60 * 60 * 1000));
      score += activityRatio * 30;
    } else { score += 30; }
    
    const daysInactive = this.daysSinceLastActivity();
    if (daysInactive <= 1) score += 30;
    else if (daysInactive <= 3) score += 20;
    else if (daysInactive <= 7) score += 10;
    else if (daysInactive <= 14) score += 5;
    
    return Math.min(100, Math.floor(score));
  }

  /** RG-ENR-040 : Taux d'assiduité */
  public getAttendanceRate(): number {
    const daysSinceEnroll = this.daysSinceEnrollment();
    if (daysSinceEnroll === 0) return 100;
    const activityDays = Math.min(daysSinceEnroll, Math.ceil(this.props.progressPercent / 10));
    return Math.min(100, Math.floor((activityDays / daysSinceEnroll) * 100));
  }

  /** RG-ENR-041 : Message de motivation personnalisé */
  public getMotivationMessage(): string {
    const progress = this.props.progressPercent;
    const daysInactive = this.daysSinceLastActivity();
    
    if (progress === 0) return "🚀 Commencez votre formation dès aujourd'hui !";
    if (progress < 25) return "💪 Vous avez fait vos premiers pas ! Continuez !";
    if (progress < 50) return "📚 Bon début ! Gardez ce rythme !";
    if (progress < 75) return "🎯 Vous êtes à plus de la moitié ! La ligne d'arrivée se rapproche !";
    if (progress < 100) return "🏁 Dernière ligne droite ! Vous allez bientôt obtenir votre certificat !";
    if (progress >= 100 && !this.props.certificateIssued) return "🎉 Félicitations ! Téléchargez votre certificat !";
    if (daysInactive > 14) return "⏰ Revenez terminer votre formation, vous en êtes capable !";
    if (daysInactive > 7) return "📖 Un petit effort pour reprendre votre formation ?";
    return "🌟 Continuez votre excellente progression !";
  }

  /** RG-ENR-042 : Prochain objectif à atteindre */
  public getNextMilestone(): { targetPercent: number; remainingPercent: number; estimatedDays: number; reward: string } {
    const current = this.props.progressPercent;
    let targetPercent: number, reward: string;
    
    if (current < 25) { targetPercent = 25; reward = "🎖️ Badge 'Démarrage réussi'"; }
    else if (current < 50) { targetPercent = 50; reward = "🎖️ Badge 'Mi-parcours'"; }
    else if (current < 75) { targetPercent = 75; reward = "🎖️ Badge 'Presque là'"; }
    else if (current < 100) { targetPercent = 100; reward = "🏅 Certificat de réussite"; }
    else { targetPercent = 100; reward = "✅ Objectif atteint !"; }
    
    const remainingPercent = targetPercent - current;
    const progressPerDay = current > 0 ? current / this.daysSinceEnrollment() : 1;
    const estimatedDays = progressPerDay > 0 ? Math.ceil(remainingPercent / progressPerDay) : 30;
    
    return { targetPercent, remainingPercent, estimatedDays: Math.max(1, estimatedDays), reward };
  }

  /** RG-ENR-043 : Sessions recommandées par semaine */
  public getRecommendedSessionsPerWeek(): number {
    const daysUntilExpiry = this.daysUntilExpiration();
    const remainingProgress = 100 - this.props.progressPercent;
    if (!daysUntilExpiry || daysUntilExpiry <= 0) return 3;
    
    const estimatedHoursNeeded = remainingProgress * 0.5;
    const weeksLeft = daysUntilExpiry / 7;
    if (weeksLeft <= 0) return 5;
    
    let sessions = Math.ceil(estimatedHoursNeeded / weeksLeft);
    return Math.min(7, Math.max(1, sessions));
  }

  /** RG-ENR-044 : Score de régularité (0-1) */
 /** RG-ENR-044 : Score de régularité (0-1) */
/** RG-ENR-044 : Score de régularité (0-1) */
public getConsistencyScore(connectionDates: Date[]): number {
  if (!connectionDates?.length || connectionDates.length < 2) {
    return 0;
  }
  
  const validDates = connectionDates.filter(date => date instanceof Date && !isNaN(date.getTime()));
  
  if (validDates.length < 2) {
    return 0;
  }
  
  let regularIntervals = 0;
  
  for (let i = 1; i < validDates.length; i++) {
    const current = validDates[i];
    const previous = validDates[i - 1];
    
    if (current && previous) {
      const diffDays = Math.floor((current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays <= 2) regularIntervals++;
    }
  }
  
  return regularIntervals / (validDates.length - 1);
}

  // ============================================
  // PROLONGATION ET TRANSFERT (RG-ENR-045 à RG-ENR-048)
  // ============================================

  /** RG-ENR-045 : Vérifie l'éligibilité à la prolongation */
  public isEligibleForExtension(): boolean {
    if (!this.isActive() && !this.isSuspended()) return false;
    if (this.isExpired()) return false;
    return this.daysSinceLastActivity() <= 7 && this.props.progressPercent >= 30;
  }

  /** RG-ENR-046 : Prolonge l'inscription */
  public extend(additionalDays: number, reason: string): Enrollment {
    if (!this.isEligibleForExtension()) throw new Error("Inscription non éligible à la prolongation");
    if (additionalDays <= 0 || additionalDays > 180) throw new Error("Prolongation invalide (1-180 jours)");
    if (!reason || reason.trim().length < 5) throw new Error("Motif requis (minimum 5 caractères)");

    const currentExpiry = this.props.expiresAt || this.props.enrolledAt;
    const newExpiry = new Date(currentExpiry);
    newExpiry.setDate(newExpiry.getDate() + additionalDays);

    return Enrollment.reconstitute({
      ...this.props,
      expiresAt: newExpiry,
      status: this.isSuspended() ? "ACTIVE" : this.props.status,
      suspendedAt: this.isSuspended() ? null : this.props.suspendedAt,
      suspendedReason: this.isSuspended() ? null : this.props.suspendedReason,
      updatedAt: new Date(),
    });
  }

  /** RG-ENR-047 : Vérifie si transférable */
  public isTransferable(): boolean {
    return this.isActive() && this.props.progressPercent < 30;
  }

  /** RG-ENR-048 : Transfère l'inscription */
  public transfer(newUserId: string, reason: string): Enrollment {
    if (!this.isTransferable()) throw new Error("L'inscription n'est pas transférable");
    if (!newUserId || newUserId.trim().length === 0) throw new Error("L'ID du nouveau bénéficiaire est requis");
    if (!reason || reason.trim().length < 5) throw new Error("La raison du transfert est requise");

    return Enrollment.reconstitute({
      ...this.props,
      userId: newUserId,
      progressPercent: 0,
      lastAccessedAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // ============================================
  // NOTIFICATIONS (RG-ENR-049 à RG-ENR-052)
  // ============================================

  /** RG-ENR-049 : Génère les notifications */
 public generateNotifications(): Notification[] {
  const notifications: Notification[] = [];
  // ... le reste du code

    
    if (this.isAtRiskOfDropout()) {
      notifications.push({ type: "warning", priority: "high", message: "Plus de 14 jours sans activité. Reprenez votre formation !", action: "REPRENDRE" });
    }
    
    if (this.props.progressPercent === 25) notifications.push({ type: "celebration", priority: "medium", message: "25% complété !", action: "PARTAGER" });
    if (this.props.progressPercent === 50) notifications.push({ type: "celebration", priority: "medium", message: "50% complété ! Bravo !", action: "PARTAGER" });
    if (this.props.progressPercent === 75) notifications.push({ type: "celebration", priority: "high", message: "75% complété ! Plus que 25% !", action: "PARTAGER" });
    if (this.props.progressPercent === 100 && !this.props.certificateIssued) {
      notifications.push({ type: "celebration", priority: "high", message: "Formation terminée ! Téléchargez votre certificat !", action: "CERTIFICAT" });
    }
    
    if (this.isNearExpiration()) {
      notifications.push({ type: "expiration", priority: "high", message: `Accès expire dans ${this.daysUntilExpiration()} jours !`, action: "PROLONGER" });
    }
    
    if (this.daysSinceLastActivity() === 7) {
      notifications.push({ type: "reminder", priority: "medium", message: "Une semaine sans activité. Continuez votre formation !", action: "REPRENDRE" });
    }
    
    return notifications;
  }

  /** RG-ENR-050 : Génère un rappel d'activité */
  public generateActivityReminder(): { type: "WARNING" | "CRITICAL" | "NONE"; message: string } {
    const daysInactive = this.daysSinceLastActivity();
    if (daysInactive >= 21) return { type: "CRITICAL", message: "Aucune activité depuis plus de 3 semaines. Votre inscription risque d'être suspendue." };
    if (daysInactive >= 14) return { type: "WARNING", message: "Aucune activité depuis 2 semaines. Reprenez votre formation !" };
    if (daysInactive >= 7) return { type: "WARNING", message: "Une semaine sans activité. N'oubliez pas votre formation !" };
    return { type: "NONE", message: "" };
  }

  // ============================================
  // STATISTIQUES ET REPORTING (RG-ENR-051 à RG-ENR-058)
  // ============================================

  /** RG-ENR-051 : Génère un résumé statistique complet */
  public generateStatistics(): {
    general: { daysActive: number; completionRate: number; pace: "slow" | "normal" | "fast"; estimatedCompletionDate: Date | null };
    engagement: { score: number; consistency: number; riskLevel: "low" | "medium" | "high" };
    financial: { amountPaid: number | null; costPerProgress: number | null; refundableAmount: number; isRefundable: boolean };
  } {
    const daysActive = this.daysSinceEnrollment();
    const completionRate = this.props.progressPercent;
    
    let pace: "slow" | "normal" | "fast" = "normal";
    if (daysActive > 0) {
      const progressPerDay = completionRate / daysActive;
      if (progressPerDay < 1) pace = "slow";
      else if (progressPerDay > 3) pace = "fast";
    }
    
    let riskLevel: "low" | "medium" | "high" = "low";
    if (this.isAtRiskOfDropout()) riskLevel = "high";
    else if (this.daysSinceLastActivity() > 7) riskLevel = "medium";
    
    const costPerProgress = this.props.amountPaid && completionRate > 0 ? this.props.amountPaid / completionRate : null;
    
    return {
      general: { daysActive, completionRate, pace, estimatedCompletionDate: this.getEstimatedCompletionDate() },
      engagement: { score: this.getEngagementScore(), consistency: 0, riskLevel },
      financial: { amountPaid: this.props.amountPaid, costPerProgress, refundableAmount: this.getRefundableAmount(), isRefundable: this.isRefundable() },
    };
  }

  /** RG-ENR-052 : Statut textuel pour l'UI */
  public getStatusText(): { label: string; color: "green" | "orange" | "red" | "gray" | "blue"; actionNeeded: boolean } {
    switch (this.props.status) {
      case "ACTIVE":
        if (this.isAtRiskOfDropout()) return { label: "Risque d'abandon", color: "orange", actionNeeded: true };
        if (this.props.progressPercent === 0) return { label: "À commencer", color: "blue", actionNeeded: true };
        if (this.props.progressPercent >= 100) return { label: "Terminée", color: "green", actionNeeded: false };
        return { label: "En cours", color: "green", actionNeeded: false };
      case "COMPLETED": return { label: "Certifiée", color: "green", actionNeeded: false };
      case "SUSPENDED": return { label: "Suspendue", color: "orange", actionNeeded: true };
      case "CANCELLED": return { label: "Annulée", color: "gray", actionNeeded: false };
      case "EXPIRED": return { label: "Expirée", color: "red", actionNeeded: true };
      default: return { label: "Inconnu", color: "gray", actionNeeded: false };
    }
  }

  /** RG-ENR-053 : Rapport de progression */
  public generateProgressReport(): { startDate: Date; currentProgress: number; timeSpent: number; estimatedCompletion: Date | null; status: string; recommendations: string[] } {
    const recommendations: string[] = [];
    if (this.isAtRiskOfDropout()) recommendations.push("Reprenez votre formation dès aujourd'hui !");
    if (this.isNearExpiration()) recommendations.push(`Votre accès expire dans ${this.daysUntilExpiration()} jours. Accélérez votre rythme.`);
    if (this.props.progressPercent < 25 && this.daysSinceEnrollment() > 14) recommendations.push("Vous semblez bloqué. Contactez votre mentor.");
    recommendations.push(`Nous vous recommandons ${this.getRecommendedSessionsPerWeek()} sessions par semaine.`);
    
    return {
      startDate: this.props.enrolledAt,
      currentProgress: this.props.progressPercent,
      timeSpent: this.props.progressPercent > 0 ? Math.floor(this.daysSinceEnrollment() * 0.5) : 0,
      estimatedCompletion: this.getEstimatedCompletionDate(),
      status: this.props.status,
      recommendations,
    };
  }

  /** RG-ENR-054 : Export des données */
  public exportLearningData(moduleProgress: { moduleId: string; progress: number }[]): {
    enrollmentId: string; formationId: string; startedAt: Date; lastActivity: Date;
    overallProgress: number; moduleBreakdown: { moduleId: string; progress: number }[]; timeSpent: number;
  } {
    return {
      enrollmentId: this.props.id,
      formationId: this.props.formationId,
      startedAt: this.props.enrolledAt,
      lastActivity: this.props.lastAccessedAt,
      overallProgress: this.props.progressPercent,
      moduleBreakdown: moduleProgress,
      timeSpent: this.props.progressPercent > 0 ? this.daysSinceEnrollment() * 30 : 0,
    };
  }

  // ============================================
  // VALIDATIONS D'INTÉGRITÉ (RG-ENR-055 à RG-ENR-059)
  // ============================================

  /** RG-ENR-055 : Validation croisée avec formation */
  public validateWithFormation(formation: { dureeEstimee: number; prix: number; estGratuit: boolean }): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!formation.estGratuit && (!this.props.amountPaid || this.props.amountPaid < formation.prix)) {
      errors.push(`Montant payé (${this.props.amountPaid}) inférieur au prix (${formation.prix})`);
    }
    if (formation.estGratuit && this.props.amountPaid && this.props.amountPaid > 0) {
      errors.push("La formation est gratuite, aucun paiement ne devrait être effectué");
    }
    return { valid: errors.length === 0, errors };
  }

  /** RG-ENR-056 : Vérification complète d'intégrité */
  public validateIntegrity(): { isValid: boolean; issues: string[]; severity: "low" | "medium" | "high" } {
    const issues: string[] = [];
    let severity: "low" | "medium" | "high" = "low";
    
    if (!this.props.userId) { issues.push("userId manquant"); severity = "high"; }
    if (!this.props.formationId) { issues.push("formationId manquant"); severity = "high"; }
    if (this.props.progressPercent < 0 || this.props.progressPercent > 100) { issues.push(`Progression invalide: ${this.props.progressPercent}`); severity = "high"; }
    if (this.props.completedAt && this.props.completedAt < this.props.enrolledAt) { issues.push("Date complétion antérieure à l'inscription"); severity = "medium"; }
    if (this.props.expiresAt && this.props.expiresAt < this.props.enrolledAt) { issues.push("Date expiration antérieure à l'inscription"); severity = "high"; }
    if (this.props.status === "COMPLETED" && this.props.progressPercent < 100) { issues.push("Statut COMPLETED mais progression < 100%"); severity = "medium"; }
    if (this.props.certificateIssued && this.props.status !== "COMPLETED") { issues.push("Certificat émis mais formation non terminée"); severity = "high"; }
    
    return { isValid: issues.length === 0, issues, severity };
  }

  /** RG-ENR-057 : Auto-réparation */
  public autoRepair(): Enrollment {
    let repaired: Enrollment = this;
    if (repaired.props.progressPercent < 0) repaired = Enrollment.reconstitute({ ...repaired.props, progressPercent: 0 });
    if (repaired.props.progressPercent > 100) repaired = Enrollment.reconstitute({ ...repaired.props, progressPercent: 100 });
    if (repaired.props.progressPercent >= 100 && repaired.props.status === "ACTIVE") {
      repaired = Enrollment.reconstitute({ ...repaired.props, status: "COMPLETED", completedAt: repaired.props.completedAt || new Date() });
    }
    if (repaired.isExpired() && repaired.props.status === "ACTIVE") {
      repaired = Enrollment.reconstitute({ ...repaired.props, status: "EXPIRED" });
    }
    return repaired;
  }

  /** RG-ENR-058 : Vérifie la cohérence */
  public isValid(): boolean {
    return !!(this.props.userId && this.props.formationId && this.props.progressPercent >= 0 && this.props.progressPercent <= 100);
  }

  /** RG-ENR-059 : Vérifie si peut être reprise après suspension */
  public canResumeAfterSuspension(): boolean {
    return this.isSuspended() && !this.isExpired();
  }

  // ============================================
  // UTILITAIRES (RG-ENR-060 à RG-ENR-065)
  // ============================================

  /** RG-ENR-060 : Jours restants */
  public getRemainingDays(): number {
    if (!this.props.expiresAt) return 90;
    const diff = this.props.expiresAt.getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  /** RG-ENR-061 : Phase d'essai */
  public isInTrialPeriod(trialDays: number = 7): boolean {
    return this.daysSinceEnrollment() <= trialDays && !this.isPaid();
  }

  /** RG-ENR-062 : ID de tracking */
  public getTrackingId(): string {
    return `ENR-${this.props.id.substring(0, 8)}-${this.props.userId.substring(0, 4)}`;
  }

  /** RG-ENR-063 : Hash unique */
  public generateUniqueHash(): string {
    const data = `${this.props.userId}-${this.props.formationId}-${this.props.enrolledAt.toISOString()}`;
    return Buffer.from(data).toString("base64").substring(0, 32);
  }

  /** RG-ENR-064 : Vérifie la duplicabilité */
  public canBeDuplicated(): boolean {
    return this.isCancelled() || this.isExpired();
  }

  /** RG-ENR-065 : Duplique l'inscription */
  public duplicate(newUserId?: string): Enrollment {
    if (!this.canBeDuplicated()) throw new Error("Cette inscription ne peut pas être dupliquée");
    return Enrollment.create({
      userId: newUserId || this.props.userId,
      formationId: this.props.formationId,
      amount: this.props.amountPaid || undefined,
      paymentMethod: this.props.paymentMethod || undefined,
    });
  }

  // ============================================
  // ÉLIGIBILITÉS COMMERCIALES (RG-ENR-066 à RG-ENR-068)
  // ============================================

  /** RG-ENR-066 : Éligibilité réduction */
  public isEligibleForDiscount(): boolean {
    return this.props.progressPercent > 75 && this.daysSinceEnrollment() < 60;
  }

  /** RG-ENR-067 : Éligibilité promotion */
  public isEligibleForPromotion(promotionRules: { minProgress: number; maxDaysInactive: number; minDaysSinceEnrollment: number }): boolean {
    return this.props.progressPercent >= promotionRules.minProgress &&
           this.daysSinceLastActivity() <= promotionRules.maxDaysInactive &&
           this.daysSinceEnrollment() >= promotionRules.minDaysSinceEnrollment &&
           this.isActive();
  }

  // ============================================
  // SÉRIALISATION (RG-ENR-069 à RG-ENR-071)
  // ============================================

  /** RG-ENR-069 : Version publique */
  public toPublic(): Omit<EnrollmentProps, "transactionId" | "amountPaid"> {
    return {
      id: this.props.id,
      userId: this.props.userId,
      formationId: this.props.formationId,
      enrolledAt: this.props.enrolledAt,
      expiresAt: this.props.expiresAt,
      lastAccessedAt: this.props.lastAccessedAt,
      completedAt: this.props.completedAt,
      status: this.props.status,
      suspendedAt: this.props.suspendedAt,
      suspendedReason: this.props.suspendedReason,
      cancelledAt: this.props.cancelledAt,
      cancelledReason: this.props.cancelledReason,
      progressPercent: this.props.progressPercent,
      certificateIssued: this.props.certificateIssued,
      certificateUrl: this.props.certificateUrl,
      paymentStatus: this.props.paymentStatus,
      paymentMethod: this.props.paymentMethod,
      currency: this.props.currency,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }

  /** RG-ENR-070 : Version admin */
  public toAdmin(): EnrollmentProps {
    return { ...this.props };
  }

  /** RG-ENR-071 : JSON pour API */
  public toJSON(): Record<string, unknown> {
    return {
      id: this.props.id,
      formationId: this.props.formationId,
      enrolledAt: this.props.enrolledAt.toISOString(),
      expiresAt: this.props.expiresAt?.toISOString() ?? null,
      lastAccessedAt: this.props.lastAccessedAt.toISOString(),
      completedAt: this.props.completedAt?.toISOString() ?? null,
      status: this.props.status,
      progressPercent: this.props.progressPercent,
      certificateIssued: this.props.certificateIssued,
      certificateUrl: this.props.certificateUrl,
      paymentStatus: this.props.paymentStatus,
      canAccess: this.canAccess(),
      isExpired: this.isExpired(),
      daysRemaining: this.getRemainingDays(),
      nextMilestone: this.getNextMilestone(),
      motivationMessage: this.getMotivationMessage(),
    };
  }
}