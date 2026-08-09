// src/usecases/enrollment_usecase/pay.enrollment.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { FormationGateway } from "../../domain/gateways/formation.gateway.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import { Enrollment } from "../../domain/entities/Enrollement.js";
import { PAYMENTSTATUS, PaymentStatus, EnrollmentStatus } from "../../shared/constant.js";

export interface PayEnrollmentInputDTO {
  userId: string;
  enrollmentId: string;
  paymentMethod?: string;
  transactionId?: string;
}

export interface PayEnrollmentOutputDTO {
  id: string;
  status: EnrollmentStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string | null;
  amountPaid: number | null;
  transactionId: string | null;
  canAccess: boolean;
  message: string;
}

export class PayEnrollmentUseCase {
  private constructor(
    private readonly enrollmentGateway: EnrollmentGateway,
    private readonly formationGateway: FormationGateway,
    private readonly userGateway: UserGateway
  ) {}

  public static create(
    enrollmentGateway: EnrollmentGateway,
    formationGateway: FormationGateway,
    userGateway: UserGateway
  ): PayEnrollmentUseCase {
    return new PayEnrollmentUseCase(enrollmentGateway, formationGateway, userGateway);
  }

  public async execute(dto: PayEnrollmentInputDTO): Promise<PayEnrollmentOutputDTO> {
    // RG-PAY-001 : L'utilisateur doit exister
    const user = await this.userGateway.findById(dto.userId);
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    // RG-PAY-002 : Récupérer l'inscription
    const enrollmentData = await this.enrollmentGateway.findById(dto.enrollmentId);
    if (!enrollmentData) {
      throw new Error("Inscription non trouvée");
    }

    // RG-PAY-003 : Seul le propriétaire (ou admin/pédagogue) peut payer son inscription
    if (enrollmentData.userId !== dto.userId && !["ADMIN", "PEDAGOGIQUE"].includes(user.role)) {
      throw new Error("Vous n'êtes pas autorisé à payer cette inscription");
    }

    // RG-PAY-004 : Le paiement doit être en attente
    if (enrollmentData.paymentStatus !== PAYMENTSTATUS.PENDING) {
      throw new Error(`Le paiement n'est pas en attente. Statut actuel : ${enrollmentData.paymentStatus}`);
    }

    // RG-PAY-005 : L'inscription doit être active
    if (enrollmentData.status !== "ACTIVE") {
      throw new Error("L'inscription n'est pas active");
    }

    // RG-PAY-006 : Le montant à payer doit être connu
    const amount = enrollmentData.amountPaid ?? 0;
    if (amount <= 0) {
      throw new Error("Le montant de l'inscription est invalide");
    }

    const paymentMethod = (dto.paymentMethod ?? enrollmentData.paymentMethod ?? "MANUEL").trim();
    if (!paymentMethod) {
      throw new Error("La méthode de paiement est requise");
    }

    // RG-PAY-007 : Reconstitution de l'entité pour utiliser ses méthodes
    const entity = Enrollment.reconstitute({
      id: enrollmentData.id,
      userId: enrollmentData.userId,
      formationId: enrollmentData.formationId,
      enrolledAt: enrollmentData.enrolledAt,
      expiresAt: enrollmentData.expiresAt,
      lastAccessedAt: enrollmentData.lastAccessedAt,
      completedAt: enrollmentData.completedAt,
      status: enrollmentData.status as EnrollmentStatus,
      suspendedAt: enrollmentData.suspendedAt,
      suspendedReason: enrollmentData.suspendedReason,
      cancelledAt: enrollmentData.cancelledAt,
      cancelledReason: enrollmentData.cancelledReason,
      progressPercent: enrollmentData.progressPercent,
      certificateIssued: enrollmentData.certificateIssued,
      certificateUrl: enrollmentData.certificateUrl,
      paymentStatus: enrollmentData.paymentStatus as PaymentStatus,
      paymentMethod: enrollmentData.paymentMethod,
      amountPaid: enrollmentData.amountPaid,
      currency: enrollmentData.currency,
      transactionId: enrollmentData.transactionId,
      createdAt: enrollmentData.createdAt,
      updatedAt: enrollmentData.updatedAt,
    });

    // RG-PAY-008 : Simulation de paiement en ligne → confirmation immédiate
    const transactionId = (dto.transactionId ?? `SIM-${Date.now()}`).trim();
    const confirmed = entity.confirmPayment(transactionId, amount, paymentMethod);

    // RG-PAY-009 : Sauvegarder
    const saved = await this.enrollmentGateway.update(confirmed);

    // RG-PAY-010 : Incrémenter le compteur d'inscrits
    await this.formationGateway.incrementerInscrits(saved.formationId);

    return {
      id: saved.id,
      status: saved.status,
      paymentStatus: saved.paymentStatus,
      paymentMethod: saved.paymentMethod,
      amountPaid: saved.amountPaid,
      transactionId: saved.transactionId,
      canAccess: saved.canAccess(),
      message: "Paiement effectué avec succès. Tu as maintenant accès à la formation.",
    };
  }
}
