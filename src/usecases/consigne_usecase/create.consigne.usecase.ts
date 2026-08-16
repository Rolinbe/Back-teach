// src/usecases/consigne_usecase/create.consigne.usecase.ts

import { Consigne } from "../../domain/entities/Consigne.js";
import type { ConsigneGateway } from "../../domain/gateways/consigne.gateway.js";
import type { NotificationGateway } from "../../domain/gateways/notification.gateway.js";

export interface CreateConsigneInputDTO {
  titre: string;
  titreMg?: string | null;
  description?: string | null;
  descriptionMg?: string | null;
  date: string;
  type?: "CONSIGNE" | "SESSION" | "RDV";
  mentorId: string;
  apprenantId?: string | null;
  formationId?: string | null;
}

export class CreateConsigneUseCase {
  private constructor(
    private readonly consigneGateway: ConsigneGateway,
    private readonly notificationGateway: NotificationGateway
  ) {}

  public static create(
    consigneGateway: ConsigneGateway,
    notificationGateway: NotificationGateway
  ): CreateConsigneUseCase {
    return new CreateConsigneUseCase(consigneGateway, notificationGateway);
  }

  public async execute(dto: CreateConsigneInputDTO) {
    // RG-CNS-002 : Date valide
    const date = new Date(dto.date);
    if (isNaN(date.getTime())) {
      throw new Error("La date de la consigne est invalide");
    }

    // RG-CNS-003 : Mentor requis
    if (!dto.mentorId) {
      throw new Error("Le mentor est requis");
    }

    const consigne = Consigne.create({
      titre: dto.titre,
      titreMg: dto.titreMg ?? null,
      description: dto.description ?? null,
      descriptionMg: dto.descriptionMg ?? null,
      date,
      type: dto.type ?? "CONSIGNE",
      mentorId: dto.mentorId,
      apprenantId: dto.apprenantId ?? null,
      formationId: dto.formationId ?? null,
    });

    const saved = await this.consigneGateway.save(consigne);

    // RG-CNS-004 : Création d'une notification de rappel
    // pour les apprenants ciblés (silencieux en cas d'échec, non bloquant)
    try {
      await this.notificationGateway.createConsigneReminders({
        id: saved.id,
        titre: saved.titre,
        date: saved.date,
        apprenantId: saved.apprenantId,
        formationId: saved.formationId,
      });
    } catch (error: any) {
      console.error("❌ [CreateConsigneUseCase] Échec notification de rappel:", error?.message);
    }

    return saved.toPublic();
  }
}
