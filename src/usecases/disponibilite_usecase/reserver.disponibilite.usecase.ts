// src/usecases/disponibilite_usecase/reserver.disponibilite.usecase.ts

import type { DisponibiliteGateway } from "../../domain/gateways/disponibilite.gateway.js";
import type { RdvGateway } from "../../domain/gateways/rdv.gateway.js";
import { RendezVous } from "../../domain/entities/RendezVous.js";
import type { PrismaClient } from "@prisma/client";
import type { NotificationGateway } from "../../domain/gateways/notification.gateway.js";

export interface ReserverDisponibiliteInput {
  abonneId: string;
  disponibiliteId: string;
  motif?: string | null;
  formationId?: string | null;
}

export class ReserverDisponibiliteUseCase {
  private constructor(
    private readonly prisma: PrismaClient,
    private readonly disponibiliteGateway: DisponibiliteGateway,
    private readonly rdvGateway: RdvGateway,
    private readonly notificationGateway: NotificationGateway
  ) {}

  public static create(
    prisma: PrismaClient,
    disponibiliteGateway: DisponibiliteGateway,
    rdvGateway: RdvGateway,
    notificationGateway: NotificationGateway
  ): ReserverDisponibiliteUseCase {
    return new ReserverDisponibiliteUseCase(prisma, disponibiliteGateway, rdvGateway, notificationGateway);
  }

  public async execute(dto: ReserverDisponibiliteInput) {
    const dispo = await this.disponibiliteGateway.findById(dto.disponibiliteId);
    if (!dispo) {
      throw new Error("Créneau de disponibilité non trouvé");
    }
    if (dispo.mentorId === dto.abonneId) {
      throw new Error("Vous ne pouvez pas réserver votre propre créneau");
    }
    if (dispo.statut !== "LIBRE") {
      throw new Error("Ce créneau est déjà réservé");
    }

    const dateRdv = new Date(dispo.date);
    const debutParts = dispo.heureDebut.split(":");
    const [hh, mm] = [Number(debutParts[0]), Number(debutParts[1])];
    dateRdv.setUTCHours(hh, mm, 0, 0);
    if (dateRdv.getTime() < Date.now()) {
      throw new Error("Ce créneau est déjà passé");
    }

    const finParts = dispo.heureFin.split(":");
    const debutMin = Number(debutParts[0]) * 60 + Number(debutParts[1]);
    const finMin = Number(finParts[0]) * 60 + Number(finParts[1]);
    const dureeMinute = finMin - debutMin;

    const rdv = RendezVous.create({
      mentorId: dispo.mentorId,
      abonneId: dto.abonneId,
      formationId: dto.formationId ?? null,
      dateRdv,
      dureeMinute: dureeMinute > 0 ? dureeMinute : 30,
      type: "MENTORAT",
      motif: dto.motif,
    });

    const saved = await this.prisma.$transaction(async () => {
      await this.disponibiliteGateway.occuper(dto.disponibiliteId, "OCCUPE");
      return this.rdvGateway.save(rdv);
    });

    try {
      await this.notificationGateway.createCustomNotification({
        userId: dispo.mentorId,
        type: "MENTOR",
        title: "Nouvelle demande de rendez-vous",
        message: `Un apprenant a réservé un créneau le ${dateRdv.toLocaleDateString("fr-FR")} à ${dateRdv.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}.`,
        action: "RDV",
        metadata: { rdvId: saved.id },
      });
    } catch (error: any) {
      console.error("❌ [ReserverDisponibiliteUseCase] Échec notification mentor:", error?.message);
    }

    return saved.toPublic();
  }
}
