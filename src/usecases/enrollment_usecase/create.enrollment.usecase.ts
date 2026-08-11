// src/usecases/enrollment_usecase/create.enrollment.usecase.ts

import crypto from "crypto";
import type { EnrollmentGateway } from "../../domain/gateways/enrollement.gateway.js";
import type { FormationGateway } from "../../domain/gateways/formation.gateway.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";
import type { GamificationGateway } from "../../domain/gateways/gamification.gateway.js";
import type { CreateEnrollmentInputDTO, CreateEnrollmentOutputDTO } from "../../domain/dtos/enrollement.dtos.js";
import { Enrollment } from "../../domain/entities/Enrollement.js";
import { PaymentStatus, EnrollmentStatus, XP_REWARDS } from "../../shared/constant.js";

export class CreateEnrollmentUseCase {
  private constructor(
    private readonly enrollmentGateway: EnrollmentGateway,
    private readonly formationGateway: FormationGateway,
    private readonly userGateway: UserGateway,
    private readonly gamificationGateway?: GamificationGateway
  ) {}

  public static create(
    enrollmentGateway: EnrollmentGateway,
    formationGateway: FormationGateway,
    userGateway: UserGateway,
    gamificationGateway?: GamificationGateway
  ): CreateEnrollmentUseCase {
    return new CreateEnrollmentUseCase(enrollmentGateway, formationGateway, userGateway, gamificationGateway);
  }

  public async execute(dto: CreateEnrollmentInputDTO): Promise<CreateEnrollmentOutputDTO> {
    // RG-ENR-001 : Vérifier que l'utilisateur existe
    const user = await this.userGateway.findById(dto.userId);
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    // RG-ENR-002 : Vérifier que la formation existe et est publiée
    const formation = await this.formationGateway.findById(dto.formationId);
    if (!formation) {
      throw new Error("Formation non trouvée");
    }

    if (formation.statut !== "PUBLIE") {
      throw new Error("Cette formation n'est pas encore disponible");
    }

    // RG-ENR-003 : Vérifier que l'utilisateur n'est pas déjà inscrit
    const existingEnrollment = await this.enrollmentGateway.findByUserAndFormation(
      dto.userId,
      dto.formationId
    );

    if (existingEnrollment) {
      throw new Error("Vous êtes déjà inscrit à cette formation");
    }

    // RG-ENR-004 : Déterminer si la formation est payante
    // Note: Pour l'instant, on considère qu'une formation est payante si amount > 0
    const isPaidFormation = dto.amount !== undefined && dto.amount > 0;
    
    // RG-ENR-005 : Créer l'entité Enrollment
    const enrollment = Enrollment.create({
      userId: dto.userId,
      formationId: dto.formationId,
      amount: dto.amount,
      paymentMethod: dto.paymentMethod,
      expiresInDays: dto.expiresInDays,
    });

    // RG-ENR-006 : Sauvegarder
    const savedEnrollment = await this.enrollmentGateway.create(enrollment);

    // RG-ENR-007 : Si formation payante, ne pas incrémenter les inscrits tout de suite
    if (!isPaidFormation) {
      await this.formationGateway.incrementerInscrits(dto.formationId);
    }

    // RG-GAM-004 : récompenser l'inscription (badge EXPLORATEUR)
    if (this.gamificationGateway) {
      try {
        await this.gamificationGateway.awardXp(dto.userId, XP_REWARDS.ENROLLMENT, "ENROLLMENT");
      } catch (error: any) {
        console.error("❌ [CreateEnrollmentUseCase] Échec attribution XP:", error?.message);
      }
    }

    return {
      id: savedEnrollment.id,
      userId: savedEnrollment.userId,
      formationId: savedEnrollment.formationId,
      formationTitre: formation.titre,
      enrolledAt: savedEnrollment.enrolledAt,
      expiresAt: savedEnrollment.expiresAt,
      status: savedEnrollment.status,
      paymentStatus: savedEnrollment.paymentStatus,
      amountPaid: savedEnrollment.amountPaid,
      progressPercent: savedEnrollment.progressPercent,
      canAccess: savedEnrollment.canAccess(),
    };
  }
}