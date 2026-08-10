// src/usecases/enrollment_usecase/confirm.payment.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { FormationGateway } from "../../domain/gateways/formation.gateway.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import type { NotificationGateway } from "../../domain/gateways/notification.gateway.js";
import type { ConfirmPaymentInputDTO, ConfirmPaymentOutputDTO } from "../../domain/dtos/enrollement.dtos.js";
import { PAYMENTSTATUS, PaymentStatus } from "../../shared/constant.js";
import { Enrollment } from "../../domain/entities/Enrollement.js";  // ✅ Ajout de l'import

export class ConfirmPaymentUseCase {
  private constructor(
    private readonly enrollmentGateway: EnrollmentGateway,
    private readonly formationGateway: FormationGateway,
    private readonly userGateway: UserGateway,
    private readonly notificationGateway: NotificationGateway
  ) {}

  public static create(
    enrollmentGateway: EnrollmentGateway,
    formationGateway: FormationGateway,
    userGateway: UserGateway,
    notificationGateway: NotificationGateway
  ): ConfirmPaymentUseCase {
    return new ConfirmPaymentUseCase(enrollmentGateway, formationGateway, userGateway, notificationGateway);
  }

  public async execute(dto: ConfirmPaymentInputDTO): Promise<ConfirmPaymentOutputDTO> {
    // RG-ADM-001 : Vérifier que l'admin existe et a les droits
    const admin = await this.userGateway.findById(dto.adminId);
    if (!admin) {
      throw new Error("Administrateur non trouvé");
    }

    const rolesAutorises = ["ADMIN", "PEDAGOGIQUE"];
    if (!rolesAutorises.includes(admin.role)) {
      throw new Error("Seul un administrateur ou un pédagogue peut confirmer un paiement");
    }

    // RG-ADM-002 : Récupérer l'inscription (données brutes)
    const enrollmentData = await this.enrollmentGateway.findById(dto.enrollmentId);
    if (!enrollmentData) {
      throw new Error("Inscription non trouvée");
    }

    // RG-ADM-003 : Vérifier que le paiement est en attente
    if (enrollmentData.paymentStatus !== PAYMENTSTATUS.PENDING) {
      throw new Error(`Le paiement n'est pas en attente. Statut actuel : ${enrollmentData.paymentStatus}`);
    }

    // RG-ADM-004 : Vérifier que l'inscription n'est pas déjà active
    if (enrollmentData.status !== "ACTIVE") {
      throw new Error("L'inscription n'est pas active");
    }

    // ✅ RECONSTITUER L'ENTITÉ POUR UTILISER SES MÉTHODES
    const enrollmentEntity = Enrollment.reconstitute({
      id: enrollmentData.id,
      userId: enrollmentData.userId,
      formationId: enrollmentData.formationId,
      enrolledAt: enrollmentData.enrolledAt,
      expiresAt: enrollmentData.expiresAt,
      lastAccessedAt: enrollmentData.lastAccessedAt,
      completedAt: enrollmentData.completedAt,
      status: enrollmentData.status as any,
      suspendedAt: enrollmentData.suspendedAt,
      suspendedReason: enrollmentData.suspendedReason,
      cancelledAt: enrollmentData.cancelledAt,
      cancelledReason: enrollmentData.cancelledReason,
      progressPercent: enrollmentData.progressPercent,
      certificateIssued: enrollmentData.certificateIssued,
      certificateUrl: enrollmentData.certificateUrl,
      paymentStatus: enrollmentData.paymentStatus as any,
      paymentMethod: enrollmentData.paymentMethod,
      amountPaid: enrollmentData.amountPaid,
      currency: enrollmentData.currency,
      transactionId: enrollmentData.transactionId,
      createdAt: enrollmentData.createdAt,
      updatedAt: enrollmentData.updatedAt
    });

    // RG-ADM-005 : Confirmer le paiement sur l'entité
    const updatedEnrollmentEntity = enrollmentEntity.confirmPayment(
      dto.transactionId || `MANUAL-${Date.now()}`,
      enrollmentEntity.amountPaid || 0,
      enrollmentEntity.paymentMethod || "MANUAL"
    );

    // RG-ADM-006 : Sauvegarder l'entité mise à jour
    const savedEnrollment = await this.enrollmentGateway.update(updatedEnrollmentEntity);

    // RG-ADM-007 : Incrémenter le compteur d'inscrits de la formation
    await this.formationGateway.incrementerInscrits(savedEnrollment.formationId);

    // Notifier l'apprenant (silencieux en cas d'échec, non bloquant)
    try {
      await this.notificationGateway.createCustomNotification({
        userId: savedEnrollment.userId,
        type: "PAYMENT",
        title: "Paiement confirmé",
        message: `Ton paiement a été confirmé. Tu as maintenant accès à la formation.`,
        action: "PAIEMENT",
        metadata: {
          enrollmentId: savedEnrollment.id,
          formationId: savedEnrollment.formationId,
          amountPaid: savedEnrollment.amountPaid,
        },
      });
    } catch (error: any) {
      console.error("❌ [ConfirmPaymentUseCase] Échec notification paiement:", error?.message);
    }

    return {
      id: savedEnrollment.id,
      status: savedEnrollment.status,
      paymentStatus: savedEnrollment.paymentStatus,
      amountPaid: savedEnrollment.amountPaid,
      confirmedAt: new Date(),
      message: `Paiement confirmé avec succès. L'apprenant peut maintenant accéder à la formation.`,
    };
  }
}