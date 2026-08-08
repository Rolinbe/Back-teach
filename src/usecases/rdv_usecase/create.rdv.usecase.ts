// src/usecases/rdv_usecase/create.rdv.usecase.ts

import { RendezVous } from "../../domain/entities/RendezVous.js";
import type { RdvGateway } from "../../domain/gateways/rdv.gateway.js";
import type { UserGateway } from "../../domain/gateways/user_gateway.js";

export interface CreateRdvInputDTO {
  mentorId: string;
  abonneId: string;
  formationId?: string | null;
  dateRdv: string;
  dureeMinute?: number;
  type?: "COACHING" | "MENTORAT" | "SOUTIEN";
  motif?: string | null;
}

export class CreateRdvUseCase {
  private constructor(
    private readonly rdvGateway: RdvGateway,
    private readonly userGateway: UserGateway
  ) {}

  public static create(rdvGateway: RdvGateway, userGateway: UserGateway): CreateRdvUseCase {
    return new CreateRdvUseCase(rdvGateway, userGateway);
  }

  public async execute(dto: CreateRdvInputDTO) {
    // RG-RDV-001 : le mentor doit exister
    const mentor = await this.userGateway.findById(dto.mentorId);
    if (!mentor) {
      throw new Error("Le mentor n'existe pas");
    }
    const abonne = await this.userGateway.findById(dto.abonneId);
    if (!abonne) {
      throw new Error("L'abonné n'existe pas");
    }

    const rdv = RendezVous.create({
      mentorId: dto.mentorId,
      abonneId: dto.abonneId,
      formationId: dto.formationId ?? null,
      dateRdv: new Date(dto.dateRdv),
      dureeMinute: dto.dureeMinute,
      type: dto.type,
      motif: dto.motif,
    });

    const saved = await this.rdvGateway.save(rdv);
    return saved.toPublic();
  }
}
