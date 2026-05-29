import { Formation } from "../../domain/entities/Formation.js";
import type { FormationGateway } from "../../domain/gateways/formation_gateway.js";

import type{ CreateFormationInputDTO, CreateFormationOutputDTO } from "../../domain/dtos/formation.dtos.js";


export class CreateFormationUseCase {

    private constructor(
        private readonly formationGateway: FormationGateway
    ) {}

    public static create(
        formationGateway: FormationGateway
    ) {
        return new CreateFormationUseCase(formationGateway);
    }

    public async execute(
        dto: CreateFormationInputDTO
    ): Promise<CreateFormationOutputDTO> {

        // ─────────────────────────────
        // 1. VALIDATION MÉTIER
        // ─────────────────────────────

        if (!dto.titre || dto.titre.trim().length < 3) {
            throw new Error("Titre invalide");
        }

        if (!dto.description || dto.description.trim().length < 10) {
            throw new Error("Description trop courte");
        }

        if (!dto.objectifs || dto.objectifs.length === 0) {
            throw new Error("Objectifs obligatoires");
        }

        if (!dto.createurId) {
            throw new Error("Créateur requis");
        }

        // ─────────────────────────────
        // 2. CREATION ENTITE DOMAIN
        // ─────────────────────────────

        const formation = Formation.create({
            titre: dto.titre,
            description: dto.description,
            objectifs: dto.objectifs,
            volet: dto.volet,
            niveau: dto.niveau,
            dureeEstimee: dto.dureeEstimee,
            imageUrl: dto.imageUrl ?? null,
            previewUrl: dto.previewUrl ?? null,
            createurId: dto.createurId
        });


        // ─────────────────────────────
        // 3. PERSISTENCE
        // ─────────────────────────────

        const saved = await this.formationGateway.save(formation);

        // ─────────────────────────────
        // 4. OUTPUT DTO
        // ─────────────────────────────

        return {
            id: saved.id,
            titre: saved.titre,
            description: saved.description,
            objectifs: saved.objectifs,
            volet: saved.volet,
            niveau: saved.niveau,
            imageUrl: saved.imageUrl ?? null,
            previewUrl: saved.previewUrl ?? null,
            statut: saved.statut,
            dureeEstimee: saved.dureeEstimee,
            createdAt: saved.createdAt
        };
    }
}