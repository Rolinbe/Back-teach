// src/usecases/support/create.support.usecase.ts

import { CreateSupportDTO } from "../../domain/dtos/support.dtos";
import { Support } from "../../domain/entities/Support";
import { ModuleGateway } from "../../domain/gateways/module.gateway";
import { SupportGateway } from "../../domain/gateways/support.gateway";

export class CreateSupportUseCase {

    private constructor(
        private readonly supportGateway: SupportGateway,
        private readonly moduleGateway: ModuleGateway
    ) {}

    public static create(
        supportGateway: SupportGateway,
        moduleGateway: ModuleGateway
    ) {
        return new CreateSupportUseCase(
            supportGateway,
            moduleGateway
        );
    }

    public async execute(
        dto: CreateSupportDTO
    ): Promise<Support> {

        const module =
            await this.moduleGateway.findById(
                dto.moduleId
            );

        if (!module) {
            throw new Error(
                "Module introuvable"
            );
        }

        const support = Support.create({

            moduleId: dto.moduleId,

            titre: dto.titre,

            description: dto.description,

            type: dto.type,

            urlFichier: dto.urlFichier,

            mimeType: dto.mimeType,

            tailleMo: dto.tailleMo,

            dureeSecondes: dto.dureeSecondes,

            ordre: dto.ordre,

            accessLevel: dto.accessLevel
        });

        return this.supportGateway.create(
            support
        );
    }
}