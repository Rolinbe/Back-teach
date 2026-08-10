// src/usecases/enrollment_usecase/cancel.payment.usecase.ts

import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import type { NotificationGateway } from "../../domain/gateways/notification.gateway.js";
import type { ConfirmPaymentOutputDTO } from "../../domain/dtos/enrollement.dtos.js";
import { PAYMENTSTATUS, PaymentStatus } from "../../shared/constant.js";
import { Enrollment } from "../../domain/entities/Enrollement.js";  // ✅ IMPORT AJOUTÉ

export interface CancelPaymentInputDTO {
  enrollmentId: string;
  adminId: string;
  reason: string;
}

export class CancelPaymentUseCase {
  private constructor(
    private readonly enrollmentGateway: EnrollmentGateway,
    private readonly userGateway: UserGateway,
    private readonly notificationGateway: NotificationGateway
  ) {}

  public static create(
    enrollmentGateway: EnrollmentGateway,
    userGateway: UserGateway,
    notificationGateway: NotificationGateway
  ): CancelPaymentUseCase {
    return new CancelPaymentUseCase(enrollmentGateway, userGateway, notificationGateway);
  }

  public async execute(dto: CancelPaymentInputDTO): Promise<ConfirmPaymentOutputDTO> {
    // Vérifier l'admin
    const admin = await this.userGateway.findById(dto.adminId);
    if (!admin || (admin.role !== "ADMIN" && admin.role !== "PEDAGOGIQUE")) {
      throw new Error("Accès non autorisé");
    }

    // Récupérer les données brutes de l'inscription
    const enrollmentData = await this.enrollmentGateway.findById(dto.enrollmentId);
    if (!enrollmentData) {
      throw new Error("Inscription non trouvée");
    }

    // Vérifier que le paiement est en attente
    if (enrollmentData.paymentStatus !== PAYMENTSTATUS.PENDING) {
      throw new Error("Seul un paiement en attente peut être annulé");
    }

    // ✅ RECONSTITUER L'ENTITÉ POUR UTILISER cancel()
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

    // ✅ Annuler l'inscription via l'entité
    const cancelledEnrollmentEntity = enrollmentEntity.cancel(dto.reason);
    
    // ✅ Sauvegarder l'entité mise à jour
    const savedEnrollment = await this.enrollmentGateway.update(cancelledEnrollmentEntity);

    // Notifier l'apprenant (silencieux en cas d'échec, non bloquant)
    try {
      await this.notificationGateway.createCustomNotification({
        userId: savedEnrollment.userId,
        type: "PAYMENT",
        title: "Paiement annulé",
        message: `Ton paiement a été annulé : ${dto.reason}`,
        action: "PAIEMENT",
        metadata: {
          enrollmentId: savedEnrollment.id,
          formationId: savedEnrollment.formationId,
        },
      });
    } catch (error: any) {
      console.error("❌ [CancelPaymentUseCase] Échec notification paiement:", error?.message);
    }

    return {
      id: savedEnrollment.id,
      status: savedEnrollment.status,
      paymentStatus: savedEnrollment.paymentStatus,
      amountPaid: savedEnrollment.amountPaid,
      confirmedAt: new Date(),
      message: `Paiement annulé : ${dto.reason}`,
    };
  }
}